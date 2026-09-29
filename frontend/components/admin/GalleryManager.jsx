"use client";

import { useCallback, useEffect, useState } from "react";
import { Plus, Trash2, Eye, EyeOff, Loader2 } from "lucide-react";
import {
  listGallery,
  createGalleryItem,
  updateGalleryItem,
  deleteGalleryItem,
} from "@/lib/adminApi";
import ImagePickerField from "./ImagePickerField";
import PreviewImage from "./PreviewImage";

const sizeOptions = ["large", "small", "vertical", "wide"];
const emptyDraft = { image: "", titleEn: "", titleRu: "", titleJa: "", size: "small" };

const inputClasses =
  "w-full bg-transparent border-b border-white/15 focus:border-accent outline-none py-1.5 text-bone placeholder:text-stone/40 text-sm transition-colors duration-200";

// The API needs a title in every language; empty ones reuse the first filled one.
function fillTitles({ titleEn, titleRu, titleJa }) {
  const primary = [titleEn, titleRu, titleJa].map((v) => v.trim()).find(Boolean) || "FURUSATO";
  return {
    titleEn: titleEn.trim() || primary,
    titleRu: titleRu.trim() || primary,
    titleJa: titleJa.trim() || primary,
  };
}

export default function GalleryManager() {
  const [images, setImages] = useState([]);
  const [state, setState] = useState("loading"); // loading | ready | error
  const [loadError, setLoadError] = useState("");
  const [draft, setDraft] = useState(emptyDraft);
  const [adding, setAdding] = useState(false);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setState("loading");
    try {
      setImages(await listGallery());
      setState("ready");
    } catch (err) {
      setLoadError(err?.message || "Couldn't load the gallery.");
      setState("error");
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const removeImage = async (img) => {
    if (!window.confirm("Remove this photo from the gallery?")) return;
    setError("");
    try {
      await deleteGalleryItem(img.id);
      setImages((list) => list.filter((i) => i.id !== img.id));
    } catch (err) {
      setError(err?.message || "Couldn't remove the photo.");
    }
  };

  const togglePublished = async (img) => {
    setError("");
    try {
      const saved = await updateGalleryItem(img.id, { isPublished: !img.isPublished });
      setImages((list) => list.map((i) => (i.id === img.id ? saved : i)));
    } catch (err) {
      setError(err?.message || "Couldn't update the photo.");
    }
  };

  const addImage = async () => {
    const image = draft.image.trim();
    if (!image) {
      setError("Upload a photo or paste an image URL first.");
      return;
    }
    try {
      // eslint-disable-next-line no-new
      new URL(image);
    } catch {
      setError("That doesn't look like a valid URL.");
      return;
    }

    setAdding(true);
    setError("");
    try {
      const sortOrder = images.reduce((max, i) => Math.max(max, i.sortOrder || 0), 0) + 1;
      const saved = await createGalleryItem({
        image,
        size: draft.size,
        sortOrder,
        ...fillTitles(draft),
      });
      setImages((list) => [...list, saved]);
      setDraft(emptyDraft);
    } catch (err) {
      setError(err?.message || "Couldn't add the photo.");
    } finally {
      setAdding(false);
    }
  };

  return (
    <div>
      <div className="mb-10">
        <p className="text-stone text-sm tracking-[0.06em] mb-2">Admin</p>
        <h1 className="font-display font-light text-3xl md:text-4xl text-bone">Gallery</h1>
        <p className="text-stone text-sm mt-2 max-w-md">
          Changes are saved to the database and appear on the public /gallery page and the
          homepage preview right away. Hidden photos stay here but are not shown to guests.
        </p>
      </div>

      {state === "loading" && <p className="text-stone text-sm">Loading…</p>}

      {state === "error" && (
        <div className="text-sm text-accent space-y-3">
          <p>{loadError}</p>
          <button
            type="button"
            onClick={load}
            className="inline-flex items-center gap-2 border border-accent/50 text-accent px-5 py-2 text-sm tracking-[0.06em] hover:bg-accent hover:text-ink transition-colors duration-200"
          >
            Try again
          </button>
        </div>
      )}

      {state === "ready" && (
        <>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 mb-10">
            {images.map((img) => (
              <div
                key={img.id}
                className={`relative aspect-square group border border-white/10 ${
                  img.isPublished ? "" : "opacity-50"
                }`}
              >
                <PreviewImage
                  src={img.image}
                  alt={img.titleEn}
                  sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                />
                <div className="absolute inset-0 bg-ink/0 group-hover:bg-ink/60 transition-colors duration-300 flex items-center justify-center gap-3">
                  <button
                    onClick={() => togglePublished(img)}
                    aria-label={img.isPublished ? "Hide from gallery" : "Show in gallery"}
                    className="opacity-0 group-hover:opacity-100 focus:opacity-100 transition-opacity duration-300 w-9 h-9 flex items-center justify-center bg-ink border border-white/30 text-bone"
                  >
                    {img.isPublished ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                  <button
                    onClick={() => removeImage(img)}
                    aria-label="Remove image"
                    className="opacity-0 group-hover:opacity-100 focus:opacity-100 transition-opacity duration-300 w-9 h-9 flex items-center justify-center bg-ink border border-accent/50 text-accent"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
                <span className="absolute bottom-1.5 left-1.5 text-[10px] tracking-[0.06em] uppercase text-bone/80 bg-ink/70 px-1.5 py-0.5">
                  {img.size}
                  {img.isPublished ? "" : " · hidden"}
                </span>
              </div>
            ))}

            {images.length === 0 && (
              <p className="col-span-full text-sm text-stone py-6">No photos yet — add one below.</p>
            )}
          </div>

          <div className="max-w-2xl border border-dashed border-white/15 p-5">
            <p className="text-xs tracking-[0.08em] text-stone mb-4">ADD A PHOTO</p>

            <div className="mb-4">
              <ImagePickerField
                value={draft.image}
                onChange={(image) => setDraft((d) => ({ ...d, image }))}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-4">
              <input
                value={draft.titleEn}
                onChange={(e) => setDraft((d) => ({ ...d, titleEn: e.target.value }))}
                placeholder="Description (EN)"
                aria-label="Description, English"
                className={inputClasses}
              />
              <input
                value={draft.titleRu}
                onChange={(e) => setDraft((d) => ({ ...d, titleRu: e.target.value }))}
                placeholder="Описание (RU)"
                aria-label="Description, Russian"
                className={inputClasses}
              />
              <input
                value={draft.titleJa}
                onChange={(e) => setDraft((d) => ({ ...d, titleJa: e.target.value }))}
                placeholder="説明 (JA)"
                aria-label="Description, Japanese"
                className={inputClasses}
              />
            </div>

            <div className="mb-5 max-w-[12rem]">
              <span className="block text-[10px] tracking-[0.08em] uppercase text-stone/60 mb-1">
                Layout shape
              </span>
              <select
                value={draft.size}
                onChange={(e) => setDraft((d) => ({ ...d, size: e.target.value }))}
                className={`${inputClasses} [color-scheme:dark]`}
              >
                {sizeOptions.map((s) => (
                  <option key={s} value={s} className="bg-ink">
                    {s}
                  </option>
                ))}
              </select>
            </div>

            <button
              onClick={addImage}
              disabled={adding}
              className="inline-flex items-center gap-2 border border-accent/50 text-accent px-5 py-2 text-sm tracking-[0.06em] hover:bg-accent hover:text-ink transition-colors duration-200 disabled:opacity-40"
            >
              {adding ? <Loader2 size={14} className="animate-spin" /> : <Plus size={14} />}
              Add photo
            </button>
          </div>
        </>
      )}

      {error && <p className="mt-4 text-sm text-accent">{error}</p>}
    </div>
  );
}
