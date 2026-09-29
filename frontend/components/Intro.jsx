"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import { introImage } from "@/lib/data";
import { useLanguage } from "./LanguageProvider";

export default function Intro() {
  const { t } = useLanguage();

  return (
    <section className="bg-ink py-28 md:py-40">
      <div className="container-editorial grid grid-cols-1 md:grid-cols-12 gap-12 md:gap-8 items-center">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-15%" }}
          transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
          className="md:col-span-7 md:pr-10"
        >
          <p className="text-stone text-sm tracking-[0.06em] mb-6">{t("intro.eyebrow")}</p>
          <h2 className="font-display font-light text-4xl sm:text-5xl md:text-6xl leading-[1.1] text-bone max-w-xl">
            {t("intro.heading")}
          </h2>
          <p className="mt-8 text-stone text-base md:text-lg leading-relaxed max-w-md">
            {t("intro.body")}
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 1.05 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true, margin: "-15%" }}
          transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
          className="md:col-span-5 relative aspect-[3/4] w-full max-w-sm mx-auto md:mx-0 md:ml-auto"
        >
          <Image
            src={introImage.src}
            alt={introImage.alt}
            fill
            sizes="(max-width: 768px) 90vw, 30vw"
            className="object-cover"
          />
        </motion.div>
      </div>
    </section>
  );
}
