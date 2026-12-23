"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { Loader2, Upload } from "lucide-react";
import { AVAILABLE_IMAGES } from "@/store/site";
import { inputCls } from "@/components/forms/Field";

interface AdminImageFieldProps {
  label?: string;
  value: string;
  onChange: (nextUrl: string) => void;
}

const MAX_DIMENSION = 1400;
const TARGET_COMPRESS_BYTES = 350 * 1024;

export async function compressPhotoIfNeeded(file: File): Promise<File> {
  if (file.size <= TARGET_COMPRESS_BYTES) {
    return file;
  }
  try {
    const objectUrl = URL.createObjectURL(file);
    try {
      const img = await new Promise<HTMLImageElement>((resolve, reject) => {
        const el = new window.Image();
        el.onload = () => resolve(el);
        el.onerror = reject;
        el.src = objectUrl;
      });
      const scale = Math.min(1, MAX_DIMENSION / Math.max(img.width, img.height));
      const width = Math.max(1, Math.round(img.width * scale));
      const height = Math.max(1, Math.round(img.height * scale));
      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d");
      if (!ctx) return file;
      ctx.drawImage(img, 0, 0, width, height);

      const outputMime = file.type === "image/png" ? "image/png" : "image/jpeg";
      const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob(resolve, outputMime, 0.85),
      );
      if (!blob || blob.size >= file.size) return file;
      return new File([blob], file.name.replace(/\.[^.]+$/, "") + (outputMime === "image/png" ? ".png" : ".jpg"), {
        type: outputMime,
      });
    } finally {
      URL.revokeObjectURL(objectUrl);
    }
  } catch {
    return file;
  }
}

export async function uploadAdminPhoto(rawFile: File): Promise<{ ok: true; url: string } | { ok: false; error: string }> {
  if (!/^image\/(jpeg|png|webp)$/i.test(rawFile.type)) {
    return { ok: false, error: "Please choose a JPG, PNG, or WebP photo." };
  }
  try {
    const prepared = await compressPhotoIfNeeded(rawFile);
    const form = new FormData();
    form.append("file", prepared);

    const res = await fetch("/api/admin/upload", {
      method: "POST",
      body: form,
    });
    const data = (await res.json().catch(() => ({}))) as {
      ok?: boolean;
      url?: string;
      error?: string;
    };
    if (!res.ok || !data.url) {
      return { ok: false, error: data.error ?? "Photo upload failed. Please try again." };
    }
    return { ok: true, url: data.url };
  } catch {
    return { ok: false, error: "Network error while uploading photo." };
  }
}

export function AdminImageField({ label, value, onChange }: AdminImageFieldProps) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  const isPreset = AVAILABLE_IMAGES.includes(value as (typeof AVAILABLE_IMAGES)[number]);

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const rawFile = e.target.files?.[0];
    e.target.value = "";
    if (!rawFile) return;

    setError("");
    setUploading(true);
    try {
      const result = await uploadAdminPhoto(rawFile);
      if (!result.ok) {
        setError(result.error);
        return;
      }
      onChange(result.url);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="block">
      {label && (
        <span className="mb-1 block text-[11px] uppercase tracking-wider text-silver">
          {label}
        </span>
      )}
      <div className="flex flex-wrap items-center gap-2.5 sm:flex-nowrap">
        <div className="relative h-11 w-14 shrink-0 overflow-hidden rounded border border-line bg-ink">
          <Image src={value || AVAILABLE_IMAGES[0]} alt={label || "Selected preview"} fill sizes="64px" className="object-cover" />
        </div>
        <select
          value={value}
          onChange={(e) => {
            setError("");
            onChange(e.target.value);
          }}
          aria-label={label || "Choose image"}
          className={`${inputCls} min-w-[140px] flex-1`}
        >
          {!isPreset && value && (
            <option value={value}>Custom Uploaded Photo</option>
          )}
          {AVAILABLE_IMAGES.map((img) => (
            <option key={img} value={img}>
              {img.replace("/images/", "")}
            </option>
          ))}
        </select>
        <input
          ref={fileRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={(e) => void handleFile(e)}
          className="sr-only"
          aria-label={`Upload ${label || "photo"}`}
        />
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          disabled={uploading}
          className="inline-flex h-[42px] shrink-0 items-center gap-1.5 rounded-sm border border-accent/55 bg-accent/15 px-3 text-xs font-semibold uppercase tracking-wider text-accent transition hover:bg-accent hover:text-ink disabled:opacity-60"
        >
          {uploading ? <Loader2 size={14} className="animate-spin" /> : <Upload size={14} />}
          <span>{uploading ? "Uploading…" : "Upload Photo"}</span>
        </button>
      </div>
      {error && (
        <p role="alert" className="mt-1.5 text-xs text-red-400">
          {error}
        </p>
      )}
    </div>
  );
}
