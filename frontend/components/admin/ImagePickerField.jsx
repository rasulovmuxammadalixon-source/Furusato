"use client";

import { useRef, useState } from "react";
import { Upload, Link2 } from "lucide-react";
import { fileToResizedBlob } from "@/lib/imageUpload";
import { uploadImage } from "@/lib/adminApi";
import PreviewImage from "./PreviewImage";

const errorMessageByCode = {
  STORAGE_NOT_CONFIGURED:
    "Image storage isn't set up on the server yet (Cloudinary). Paste an image URL instead.",
  FILE_TOO_LARGE: "That image is too large (max 5 MB).",
  INVALID_FILE_TYPE: "Only JPEG, PNG, WebP or AVIF images are allowed.",
  NETWORK_ERROR: "Can't reach the server.",
};

// Lets an admin set an image either by uploading a file (resized in the
// browser, then stored on Cloudinary through the backend) or by pasting a
// direct image URL. The value handed to onChange is always a plain https URL.
export default function ImagePickerField({ value, onChange, label = "Photo" }) {
  const fileInputRef = useRef(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const handleFile = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = ""; // allow re-selecting the same file later
    if (!file) return;
    setBusy(true);
    setError("");
    try {
      const resized = await fileToResizedBlob(file);
      const url = await uploadImage(resized);
      onChange(url);
    } catch (err) {
      setError(errorMessageByCode[err?.code] || err?.message || "Couldn't upload that image.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div>
      {label && <span className="block text-xs tracking-[0.08em] text-stone mb-2">{label}</span>}
      <div className="flex items-center gap-3">
        <div className="relative w-16 h-16 shrink-0 border border-white/15 bg-ink/40 overflow-hidden">
          {value ? (
            <PreviewImage src={value} sizes="64px" />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-stone/30 text-[10px]">
              none
            </div>
          )}
        </div>

        <div className="flex-1 min-w-0 space-y-2">
          <div className="flex items-center gap-2">
            <input
              type="url"
              value={value || ""}
              onChange={(e) => onChange(e.target.value.trim())}
              placeholder="Paste an image URL…"
              className="flex-1 min-w-0 bg-transparent border-b border-white/15 focus:border-accent outline-none py-1.5 text-bone placeholder:text-stone/40 text-sm transition-colors duration-200"
            />
            <Link2 size={14} className="text-stone/40 shrink-0" />
          </div>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={busy}
            className="inline-flex items-center gap-2 text-xs tracking-[0.06em] text-stone hover:text-accent transition-colors duration-200 disabled:opacity-50"
          >
            <Upload size={13} />
            {busy ? "Uploading…" : "Upload from device"}
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/avif"
            onChange={handleFile}
            className="hidden"
          />
          {error && <p className="text-xs text-accent">{error}</p>}
        </div>
      </div>
    </div>
  );
}
