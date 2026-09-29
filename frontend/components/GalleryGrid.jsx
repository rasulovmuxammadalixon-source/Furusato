"use client";

import { useState } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import Lightbox from "./Lightbox";
import { useLanguage } from "./LanguageProvider";

// Varying aspect ratios create the editorial, staggered look. Layout uses
// CSS multi-column masonry rather than CSS Grid row-spans: grid row-spans
// require exact row-track math and break (overlapping items, ragged gaps)
// the moment the image count isn't a clean multiple of the pattern — which
// happens as soon as images are added or removed from the admin panel.
// Masonry columns lay out any number of images correctly with no math.
const sizeAspect = {
  large: "aspect-[4/3]",
  small: "aspect-square",
  vertical: "aspect-[3/4]",
  wide: "aspect-[16/9]",
};

export default function GalleryGrid({ images }) {
  const [active, setActive] = useState(null);
  const { t } = useLanguage();

  if (!images || images.length === 0) {
    return <p className="text-stone text-sm">{t("gallery.empty")}</p>;
  }

  return (
    <>
      <div className="columns-1 sm:columns-2 lg:columns-3 gap-4 md:[column-fill:_balance]">
        {images.map((img, i) => (
          <motion.button
            key={img.id}
            onClick={() => setActive(img)}
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-10%" }}
            transition={{ duration: 0.8, delay: (i % 6) * 0.06, ease: [0.22, 1, 0.36, 1] }}
            className="relative block w-full mb-4 break-inside-avoid overflow-hidden group text-left"
            aria-label={`View larger image: ${img.alt}`}
          >
            <span className={`relative block w-full ${sizeAspect[img.size] || "aspect-[4/3]"}`}>
              <Image
                src={img.src}
                alt={img.alt}
                fill
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                className="object-cover transition-transform duration-700 ease-editorial group-hover:scale-[1.04]"
              />
              <span className="absolute inset-0 bg-ink/0 group-hover:bg-ink/10 transition-colors duration-500" />
            </span>
          </motion.button>
        ))}
      </div>

      <Lightbox image={active} onClose={() => setActive(null)} />
    </>
  );
}
