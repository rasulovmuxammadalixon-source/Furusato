"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { storyImage } from "@/lib/data";
import { useLanguage } from "./LanguageProvider";

export default function About() {
  const { t } = useLanguage();

  return (
    <section id="about" className="relative bg-charcoal py-0">
      <div className="grid grid-cols-1 md:grid-cols-12 min-h-[80vh]">
        <motion.div
          initial={{ opacity: 0, scale: 1.06 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true, margin: "-10%" }}
          transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
          className="md:col-span-7 relative min-h-[50vh] md:min-h-full"
        >
          <Image
            src={storyImage.src}
            alt={storyImage.alt}
            fill
            sizes="(max-width: 768px) 100vw, 60vw"
            className="object-cover"
          />
        </motion.div>

        <div className="md:col-span-5 flex items-center">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-15%" }}
            transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
            className="px-6 py-16 md:px-16 md:py-0 max-w-lg"
          >
            <p className="text-stone text-sm tracking-[0.06em] mb-6">{t("about.eyebrow")}</p>
            <h2 className="font-display font-light text-3xl md:text-5xl leading-[1.15] text-bone">
              {t("about.heading")}
            </h2>
            <p className="mt-6 text-stone leading-relaxed">{t("about.body")}</p>
            <Link
              href="/gallery"
              className="underline-grow inline-block mt-10 text-sm tracking-[0.1em] text-bone"
            >
              {t("about.cta")}
            </Link>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
