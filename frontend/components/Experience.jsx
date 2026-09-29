"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import { experienceImage } from "@/lib/data";
import { useLanguage } from "./LanguageProvider";

export default function Experience() {
  const { t } = useLanguage();

  return (
    <section className="relative h-[85vh] min-h-[560px] w-full overflow-hidden">
      <motion.div
        initial={{ scale: 1.1 }}
        whileInView={{ scale: 1 }}
        viewport={{ once: true, margin: "-10%" }}
        transition={{ duration: 1.6, ease: [0.22, 1, 0.36, 1] }}
        className="absolute inset-0"
      >
        <Image
          src={experienceImage.src}
          alt={experienceImage.alt}
          fill
          sizes="100vw"
          className="object-cover"
        />
        <div className="absolute inset-0 bg-ink/55" />
      </motion.div>

      <div className="relative h-full flex flex-col items-center justify-center text-center px-6">
        <motion.p
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
          className="text-stone text-sm tracking-[0.06em] mb-6"
        >
          {t("experience.eyebrow")}
        </motion.p>
        <motion.p
          initial={{ opacity: 0, y: 22 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 1, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
          className="font-display font-light text-3xl sm:text-4xl md:text-6xl text-bone max-w-3xl leading-[1.15]"
        >
          {t("experience.heading")}
        </motion.p>
      </div>
    </section>
  );
}
