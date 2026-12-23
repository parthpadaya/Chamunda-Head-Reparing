"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { ArrowLeft, ArrowRight, ImagePlus, Loader2, Plus, X } from "lucide-react";
import { AVAILABLE_IMAGES } from "@/store/site";
import { inputCls } from "@/components/forms/Field";
import { uploadAdminPhoto } from "./AdminImageField";

interface AdminMultiImageFieldProps {
  label?: string;
  images: string[];
  onChange: (nextImages: string[]) => void;
  maxImages?: number;
}

export function AdminMultiImageField({
  label,
  images,
  onChange,
  maxImages = 10,
}: AdminMultiImageFieldProps) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [presetPick, setPresetPick] = useState<string>("");
  const [uploadingStatus, setUploadingStatus] = useState<string>("");
  const [error, setError] = useState("");

  const handleFiles = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const fileList = Array.from(e.target.files ?? []);
    e.target.value = "";
    if (fileList.length === 0) return;

    setError("");
    const remainingSlots = Math.max(0, maxImages - images.length);
    if (remainingSlots === 0) {
      setError(`Maximum ${maxImages} photos allowed per item.`);
      return;
    }

    const queue = fileList.slice(0, remainingSlots);
    const uploaded: string[] = [];

    for (let i = 0; i < queue.length; i++) {
      setUploadingStatus(`Uploading ${i + 1} / ${queue.length}…`);
      const res = await uploadAdminPhoto(queue[i]);
      if (!res.ok) {
        setError(res.error);
        break;
      }
      uploaded.push(res.url);
    }

    setUploadingStatus("");
    if (uploaded.length > 0) {
      onChange([...images, ...uploaded]);
    }
  };

  const addPreset = () => {
    if (!presetPick) return;
    setError("");
    if (images.length >= maxImages) {
      setError(`Maximum ${maxImages} photos allowed per item.`);
      return;
    }
    onChange([...images, presetPick]);
    setPresetPick("");
  };

  const move = (idx: number, delta: number) => {
    const target = idx + delta;
    if (target < 0 || target >= images.length) return;
    const next = [...images];
    const [picked] = next.splice(idx, 1);
    next.splice(target, 0, picked);
    onChange(next);
  };

  const remove = (idx: number) => {
    setError("");
    const next = images.filter((_, i) => i !== idx);
    onChange(next);
  };

  const isUploading = uploadingStatus.length > 0;

  return (
    <div className="space-y-3">
      {label && (
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-[11px] uppercase tracking-wider text-silver">{label}</span>
          <span className="text-[11px] text-mute">
            {images.length} / {maxImages} photos · Shows as slider on user side
          </span>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-2.5">
        <input
          ref={fileRef}
          type="file"
          multiple
          accept="image/jpeg,image/png,image/webp"
          onChange={(e) => void handleFiles(e)}
          className="sr-only"
          aria-label={`Upload multiple ${label || "photos"}`}
        />
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          disabled={isUploading || images.length >= maxImages}
          className="inline-flex h-[42px] items-center gap-2 rounded-sm border border-accent/60 bg-accent/15 px-3.5 text-xs font-semibold uppercase tracking-wider text-accent transition hover:bg-accent hover:text-ink disabled:opacity-50"
        >
          {isUploading ? <Loader2 size={15} className="animate-spin" /> : <ImagePlus size={15} />}
          <span>{isUploading ? uploadingStatus : "Upload Photos (Multi-Select)"}</span>
        </button>

        <div className="flex min-w-[210px] flex-1 items-center gap-2 sm:max-w-xs">
          <select
            value={presetPick}
            onChange={(e) => setPresetPick(e.target.value)}
            aria-label="Add built-in workshop photo"
            className={`${inputCls} py-2 text-xs`}
          >
            <option value="">+ Add built-in photo…</option>
            {AVAILABLE_IMAGES.map((img) => (
              <option key={img} value={img}>
                {img.replace("/images/", "")}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={addPreset}
            disabled={!presetPick || images.length >= maxImages}
            aria-label="Add selected preset photo"
            className="inline-flex h-[42px] shrink-0 items-center gap-1 rounded-sm border border-line bg-ink px-3 text-xs font-semibold uppercase tracking-wider text-silver transition hover:border-accent hover:text-accent disabled:opacity-40"
          >
            <Plus size={14} /> Add
          </button>
        </div>
      </div>

      {error && (
        <p role="alert" className="text-xs text-red-400">
          {error}
        </p>
      )}

      {images.length > 0 ? (
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 md:grid-cols-5">
          {images.map((src, idx) => (
            <div
              key={`${src}-${idx}`}
              className={`group relative overflow-hidden rounded-lg border bg-ink ${
                idx === 0 ? "border-accent/70" : "border-line"
              }`}
            >
              <div className="relative aspect-[4/3] w-full">
                <Image
                  src={src}
                  alt={`Slide ${idx + 1}`}
                  fill
                  sizes="160px"
                  className="object-cover"
                />
              </div>
              <span
                className={`absolute left-1.5 top-1.5 rounded px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider ${
                  idx === 0 ? "bg-accent text-ink" : "bg-ink/85 text-silver"
                }`}
              >
                {idx === 0 ? "Cover · 1" : `#${idx + 1}`}
              </span>
              <button
                type="button"
                onClick={() => remove(idx)}
                aria-label={`Remove photo ${idx + 1}`}
                className="absolute right-1.5 top-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-ink/85 text-silver transition hover:bg-red-500 hover:text-white"
              >
                <X size={12} />
              </button>
              {images.length > 1 && (
                <div className="flex items-center justify-between border-t border-line bg-panel/90 px-1.5 py-1">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => move(idx, -1)}
                    aria-label={`Move photo ${idx + 1} left`}
                    className="rounded p-1 text-silver hover:text-accent disabled:opacity-25"
                  >
                    <ArrowLeft size={12} />
                  </button>
                  <button
                    type="button"
                    disabled={idx === images.length - 1}
                    onClick={() => move(idx, 1)}
                    aria-label={`Move photo ${idx + 1} right`}
                    className="rounded p-1 text-silver hover:text-accent disabled:opacity-25"
                  >
                    <ArrowRight size={12} />
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      ) : (
        <p className="rounded border border-dashed border-line px-3 py-4 text-center text-xs text-mute">
          No photos added yet — upload 1 or more photos above.
        </p>
      )}
    </div>
  );
}
