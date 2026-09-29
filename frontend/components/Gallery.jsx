"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { getGallery } from "@/lib/api";
import GalleryGrid from "./GalleryGrid";
import { useLanguage } from "./LanguageProvider";

export default function Gallery() {
  const [preview, setPreview] = useState([]);
  const { t, locale } = useLanguage();

  useEffect(() => {
    let mounted = true;
    getGallery(locale)
      .then((data) => {
        if (mounted) setPreview(data.slice(0, 5));
      })
      .catch(() => {
        // The homepage preview is decorative - if the API is down, just show nothing.
        if (mounted) setPreview([]);
      });
    return () => {
      mounted = false;
    };
  }, [locale]);

  return (
    <section className="bg-ink py-28 md:py-40">
      <div className="container-editorial">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-15%" }}
          transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
          className="flex flex-col md:flex-row md:items-end md:justify-between gap-6 mb-16"
        >
          <div>
            <p className="text-stone text-sm tracking-[0.06em] mb-6">{t("gallery.eyebrow")}</p>
            <h2 className="font-display font-light text-4xl md:text-5xl text-bone max-w-lg">
              {t("gallery.heading")}
            </h2>
          </div>
          <Link
            href="/gallery"
            className="underline-grow shrink-0 text-sm tracking-[0.1em] text-bone"
          >
            {t("gallery.ctaFull")}
          </Link>
        </motion.div>

        <GalleryGrid images={preview} />
      </div>
    </section>
  );
}
