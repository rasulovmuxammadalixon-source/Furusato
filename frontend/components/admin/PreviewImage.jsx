"use client";

import Image from "next/image";

// Admin thumbnails. next/image throws on anything it can't parse or that isn't
// https, and admins type/paste URLs by hand, so fall back to a plain <img>
// instead of letting a half-typed URL crash the whole admin page.
// The parent must be `relative` and have a size.
export default function PreviewImage({ src, alt = "", sizes = "100vw", className = "object-cover" }) {
  if (!src) return null;

  if (/^https:\/\//i.test(src)) {
    try {
      new URL(src);
      return <Image src={src} alt={alt} fill sizes={sizes} className={className} />;
    } catch {
      // fall through to <img>
    }
  }

  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt={alt} className={`absolute inset-0 w-full h-full ${className}`} />;
}
