"use client";

import { useState } from "react";
import Image from "next/image";
import { Pencil, Plus, Save, Star, Trash2, X } from "lucide-react";
import { AVAILABLE_IMAGES, useSiteStore } from "@/store/site";
import { inputCls } from "@/components/forms/Field";
import { Button } from "@/components/common/Button";
import { AdminImageField } from "@/components/admin/AdminImageField";
import { AdminMultiImageField } from "@/components/admin/AdminMultiImageField";
import { ImageSlider } from "@/components/common/ImageSlider";
import { getGalleryImages, type GalleryItem } from "@/types";

export function AdminContentTab({ section }: { section: "services" | "gallery" | "reviews" | "settings" }) {
  const services = useSiteStore((s) => s.services);
  const addService = useSiteStore((s) => s.addService);
  const updateService = useSiteStore((s) => s.updateService);
  const deleteService = useSiteStore((s) => s.deleteService);

  const gallery = useSiteStore((s) => s.gallery);
  const beforeAfter = useSiteStore((s) => s.beforeAfter);
  const addGalleryItem = useSiteStore((s) => s.addGalleryItem);
  const updateGalleryItem = useSiteStore((s) => s.updateGalleryItem);
  const deleteGalleryItem = useSiteStore((s) => s.deleteGalleryItem);
  const setBeforeAfter = useSiteStore((s) => s.setBeforeAfter);

  const reviews = useSiteStore((s) => s.reviews);
  const addReview = useSiteStore((s) => s.addReview);
  const deleteReview = useSiteStore((s) => s.deleteReview);

  const business = useSiteStore((s) => s.business);
  const hero = useSiteStore((s) => s.hero);
  const updateBusiness = useSiteStore((s) => s.updateBusiness);
  const updateHero = useSiteStore((s) => s.updateHero);

  // Local drafts
  const [srvTitle, setSrvTitle] = useState("");
  const [srvShort, setSrvShort] = useState("");
  const [srvImg, setSrvImg] = useState<string>(AVAILABLE_IMAGES[0]);

  const [galTitle, setGalTitle] = useState("");
  const [galCat, setGalCat] = useState<GalleryItem["category"]>("Restored");
  const [galImages, setGalImages] = useState<string[]>([AVAILABLE_IMAGES[4]]);
  const [editingGalId, setEditingGalId] = useState<string | null>(null);

  const [revName, setRevName] = useState("");
  const [revVeh, setRevVeh] = useState("");
  const [revRating, setRevRating] = useState(5);
  const [revText, setRevText] = useState("");

  const [savedBanner, setSavedBanner] = useState("");

  if (section === "services") {
    return (
      <div className="space-y-6">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!srvTitle.trim()) return;
            const slug = `${srvTitle.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${Date.now().toString(36)}`;
            addService({
              slug,
              title: srvTitle.trim(),
              short: srvShort.trim() || "Inspection-led workshop engine head service.",
              description: srvShort.trim() || "Inspection-led workshop engine head service.",
              suitable: ["Car engine heads", "Diesel engine heads"],
              process: [
                { title: "Inspection", text: "Physical inspection and measurement." },
                { title: "Workshop Work", text: "Precision machining and reconditioning." },
              ],
              image: srvImg,
              icon: "wrench",
            });
            setSrvTitle("");
            setSrvShort("");
          }}
          className="glow-border space-y-3 rounded-xl bg-panel p-5"
        >
          <div className="grid gap-3 sm:grid-cols-2">
            <input required value={srvTitle} onChange={(e) => setSrvTitle(e.target.value)} placeholder="New service title" className={inputCls} />
            <input value={srvShort} onChange={(e) => setSrvShort(e.target.value)} placeholder="Short description" className={inputCls} />
          </div>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
            <div className="min-w-0 flex-1">
              <AdminImageField label="Service Photo" value={srvImg} onChange={setSrvImg} />
            </div>
            <Button type="submit" size="sm"><Plus size={15} /> Add Service</Button>
          </div>
        </form>

        <div className="grid gap-4 md:grid-cols-2">
          {services.map((s) => (
            <div key={s.slug} className="glow-border flex gap-4 rounded-xl bg-card p-4">
              <div className="relative h-24 w-28 shrink-0 overflow-hidden rounded bg-panel">
                <Image src={s.image} alt={s.title} fill sizes="120px" className="object-cover" />
              </div>
              <div className="min-w-0 flex-1 space-y-2">
                <input
                  value={s.title}
                  onChange={(e) => updateService(s.slug, { title: e.target.value })}
                  aria-label={`Service title ${s.title}`}
                  className="w-full rounded border border-line bg-ink px-2.5 py-1.5 text-sm font-semibold text-white outline-none focus:border-accent"
                />
                <input
                  value={s.short}
                  onChange={(e) => updateService(s.slug, { short: e.target.value })}
                  aria-label={`Service summary ${s.title}`}
                  className="w-full rounded border border-line bg-ink px-2.5 py-1.5 text-xs text-silver outline-none focus:border-accent"
                />
              </div>
              <button
                type="button"
                onClick={() => deleteService(s.slug)}
                aria-label={`Delete ${s.title}`}
                className="self-start rounded p-2 text-mute hover:bg-red-500/10 hover:text-red-400"
              >
                <Trash2 size={15} />
              </button>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (section === "gallery") {
    return (
      <div className="space-y-8">
        <div className="glow-border rounded-xl bg-panel p-5">
          <h3 className="font-display text-xl font-bold uppercase">Before / After Comparison Images</h3>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <AdminImageField
              label="Before Image"
              value={beforeAfter.before}
              onChange={(url) => setBeforeAfter(url, beforeAfter.after)}
            />
            <AdminImageField
              label="After Image"
              value={beforeAfter.after}
              onChange={(url) => setBeforeAfter(beforeAfter.before, url)}
            />
          </div>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!galTitle.trim()) return;
            const clean = galImages.filter(Boolean);
            const finalImages = clean.length > 0 ? clean : [AVAILABLE_IMAGES[4]];
            addGalleryItem({
              title: galTitle.trim(),
              category: galCat,
              image: finalImages[0],
              images: finalImages,
            });
            setGalTitle("");
            setGalImages([AVAILABLE_IMAGES[4]]);
          }}
          className="glow-border space-y-4 rounded-xl bg-panel p-5"
        >
          <h3 className="font-display text-xl font-bold uppercase">Add Gallery Photo Post</h3>
          <div className="grid gap-3 sm:grid-cols-2">
            <input required value={galTitle} onChange={(e) => setGalTitle(e.target.value)} placeholder="Gallery title (e.g. Swift Cylinder Head)" className={inputCls} />
            <select value={galCat} onChange={(e) => setGalCat(e.target.value as GalleryItem["category"])} className={inputCls}>
              <option value="Damaged">Damaged</option>
              <option value="Reconditioned">Reconditioned</option>
              <option value="Restored">Restored</option>
              <option value="Machining">Machining</option>
              <option value="Components">Components</option>
            </select>
          </div>
          <AdminMultiImageField
            label="Gallery Photos (Upload Multiple Photos for Sliding Card)"
            images={galImages}
            onChange={setGalImages}
          />
          <div className="flex justify-end">
            <Button type="submit" size="sm"><Plus size={15} /> Add to Gallery</Button>
          </div>
        </form>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {gallery.map((g) => {
            const imgs = getGalleryImages(g);
            const isEditing = editingGalId === g.id;
            return (
              <div key={g.id} className="glow-border group overflow-hidden rounded-xl bg-card">
                <div className="relative aspect-[4/3] bg-panel">
                  <ImageSlider images={imgs} alt={g.title} sizes="30vw" autoPlay={false} />
                </div>
                <div className="flex items-center justify-between gap-2 p-4">
                  <div className="min-w-0">
                    <p className="text-[10px] uppercase tracking-widest text-accent">
                      {g.category} {imgs.length > 1 ? `· ${imgs.length} Photos` : ""}
                    </p>
                    <p className="truncate font-semibold text-white">{g.title}</p>
                  </div>
                  <div className="flex shrink-0 items-center gap-1">
                    <button
                      type="button"
                      onClick={() => setEditingGalId(isEditing ? null : g.id)}
                      aria-label={`Edit photos for ${g.title}`}
                      className="rounded p-2 text-silver hover:bg-white/5 hover:text-accent"
                    >
                      {isEditing ? <X size={15} /> : <Pencil size={15} />}
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteGalleryItem(g.id)}
                      aria-label={`Delete ${g.title}`}
                      className="rounded p-2 text-mute hover:bg-red-500/10 hover:text-red-400"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
                {isEditing && (
                  <div className="border-t border-line bg-panel/80 p-3">
                    <AdminMultiImageField
                      label="Edit Gallery Photos"
                      images={imgs}
                      onChange={(next) =>
                        updateGalleryItem(g.id, {
                          image: next[0] ?? g.image,
                          images: next,
                        })
                      }
                    />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  if (section === "reviews") {
    return (
      <div className="space-y-6">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!revName.trim() || !revText.trim()) return;
            addReview({ name: revName.trim(), vehicle: revVeh.trim() || "Car / Diesel Engine", rating: revRating, text: revText.trim() });
            setRevName("");
            setRevVeh("");
            setRevText("");
          }}
          className="glow-border space-y-3 rounded-xl bg-panel p-5"
        >
          <h3 className="font-display text-xl font-bold uppercase">Add Customer Review</h3>
          <div className="grid gap-3 sm:grid-cols-3">
            <input required value={revName} onChange={(e) => setRevName(e.target.value)} placeholder="Customer name" className={inputCls} />
            <input value={revVeh} onChange={(e) => setRevVeh(e.target.value)} placeholder="Vehicle e.g. Innova Crysta" className={inputCls} />
            <select value={revRating} onChange={(e) => setRevRating(Number(e.target.value))} className={inputCls}>
              {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} Stars</option>)}
            </select>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row">
            <input required value={revText} onChange={(e) => setRevText(e.target.value)} placeholder="Customer feedback…" className={inputCls} />
            <Button type="submit" size="md"><Plus size={15} /> Add Review</Button>
          </div>
        </form>

        <div className="grid gap-4 md:grid-cols-2">
          {reviews.map((r, idx) => (
            <div key={idx} className="glow-border flex flex-col justify-between rounded-xl bg-card p-5">
              <div>
                <div className="flex items-center justify-between">
                  <div className="flex gap-1">
                    {Array.from({ length: r.rating }).map((_, i) => <Star key={i} size={14} className="fill-accent text-accent" />)}
                  </div>
                  <button
                    type="button"
                    onClick={() => deleteReview(idx)}
                    aria-label={`Delete review by ${r.name}`}
                    className="rounded p-1.5 text-mute hover:bg-red-500/10 hover:text-red-400"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
                <p className="mt-3 text-sm text-silver">“{r.text}”</p>
              </div>
              <p className="mt-4 text-xs font-semibold uppercase tracking-wider text-accent">
                {r.name} <span className="text-mute">· {r.vehicle}</span>
              </p>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {savedBanner && (
        <div className="rounded-md border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-300">
          {savedBanner}
        </div>
      )}

      <div className="glow-border space-y-4 rounded-xl bg-card p-6">
        <div className="flex items-center justify-between">
          <h3 className="font-display text-2xl font-bold uppercase">Home Hero Text</h3>
          <span className="inline-flex items-center gap-1.5 text-xs text-emerald-400"><Save size={14} /> Auto-saved live</span>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block">
            <span className="mb-1 block text-xs uppercase tracking-wider text-silver">Eyebrow</span>
            <input value={hero.eyebrow} onChange={(e) => { updateHero({ eyebrow: e.target.value }); setSavedBanner("Hero settings updated live."); }} className={inputCls} />
          </label>
          <label className="block">
            <span className="mb-1 block text-xs uppercase tracking-wider text-silver">Location Badge</span>
            <input value={hero.location} onChange={(e) => { updateHero({ location: e.target.value }); setSavedBanner("Hero settings updated live."); }} className={inputCls} />
          </label>
          <label className="block">
            <span className="mb-1 block text-xs uppercase tracking-wider text-silver">Headline Line 1</span>
            <input value={hero.line1} onChange={(e) => updateHero({ line1: e.target.value })} className={inputCls} />
          </label>
          <label className="block">
            <span className="mb-1 block text-xs uppercase tracking-wider text-silver">Headline Line 2</span>
            <input value={hero.line2} onChange={(e) => updateHero({ line2: e.target.value })} className={inputCls} />
          </label>
          <label className="block sm:col-span-2">
            <span className="mb-1 block text-xs uppercase tracking-wider text-silver">Headline Line 3 (Orange Accent)</span>
            <input value={hero.line3} onChange={(e) => updateHero({ line3: e.target.value })} className={inputCls} />
          </label>
          <label className="block sm:col-span-2">
            <span className="mb-1 block text-xs uppercase tracking-wider text-silver">Hero Subtitle</span>
            <textarea rows={2} value={hero.subtitle} onChange={(e) => updateHero({ subtitle: e.target.value })} className={inputCls} />
          </label>
        </div>
      </div>

      <div className="glow-border space-y-4 rounded-xl bg-card p-6">
        <h3 className="font-display text-2xl font-bold uppercase">Workshop &amp; Contact Settings</h3>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block">
            <span className="mb-1 block text-xs uppercase tracking-wider text-silver">Workshop Name</span>
            <input value={business.name} onChange={(e) => updateBusiness({ name: e.target.value })} className={inputCls} />
          </label>
          <label className="block">
            <span className="mb-1 block text-xs uppercase tracking-wider text-silver">Phone &amp; WhatsApp Number</span>
            <input value={business.phone} onChange={(e) => updateBusiness({ phone: e.target.value, phoneDisplay: e.target.value })} className={inputCls} />
          </label>
          <label className="block sm:col-span-2">
            <span className="mb-1 block text-xs uppercase tracking-wider text-silver">Address</span>
            <input value={business.address} onChange={(e) => updateBusiness({ address: e.target.value })} className={inputCls} />
          </label>
          <label className="block sm:col-span-2">
            <span className="mb-1 block text-xs uppercase tracking-wider text-silver">Tagline</span>
            <input value={business.tagline} onChange={(e) => updateBusiness({ tagline: e.target.value })} className={inputCls} />
          </label>
          <label className="block sm:col-span-2">
            <span className="mb-1 block text-xs uppercase tracking-wider text-silver">Support Statement</span>
            <input value={business.support} onChange={(e) => updateBusiness({ support: e.target.value })} className={inputCls} />
          </label>
          <label className="block sm:col-span-2">
            <span className="mb-1 block text-xs uppercase tracking-wider text-silver">Google Maps Search Query</span>
            <input value={business.mapQuery} onChange={(e) => updateBusiness({ mapQuery: e.target.value })} className={inputCls} />
          </label>
        </div>
      </div>
    </div>
  );
}
