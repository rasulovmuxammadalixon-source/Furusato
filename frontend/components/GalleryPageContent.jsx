"use client";

import { useEffect, useState } from "react";
import { getGallery } from "@/lib/api";
import GalleryGrid from "./GalleryGrid";
import { useLanguage } from "./LanguageProvider";

export default function GalleryPageContent() {
  const [images, setImages] = useState(null);
  const [failed, setFailed] = useState(false);
  const { t, locale } = useLanguage();

  useEffect(() => {
    let mounted = true;
    setFailed(false);
    getGallery(locale)
      .then((data) => {
        if (mounted) setImages(data);
      })
      .catch(() => {
        if (mounted) setFailed(true);
      });
    return () => {
      mounted = false;
    };
  }, [locale]);

  return (
    <div className="container-editorial">
      <div className="mb-16 md:mb-20">
        <p className="text-stone text-sm tracking-[0.06em] mb-6">{t("galleryPage.eyebrow")}</p>
        <h1 className="font-display font-light text-5xl md:text-7xl text-bone max-w-2xl">
          {t("galleryPage.heading")}
        </h1>
      </div>

      {failed ? (
        <p className="text-stone text-sm">{t("gallery.error")}</p>
      ) : images === null ? (
        <p className="text-stone text-sm">{t("gallery.loading")}</p>
      ) : (
        <GalleryGrid images={images} />
      )}
    </div>
  );
}
