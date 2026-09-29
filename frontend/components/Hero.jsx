"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { heroImage } from "@/lib/data";
import { useLanguage } from "./LanguageProvider";

export default function Hero() {
  const { t } = useLanguage();

  return (
    <section className="relative h-[100svh] min-h-[640px] w-full overflow-hidden bg-ink">
      <motion.div
        initial={{ scale: 1.12, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 2.4, ease: [0.22, 1, 0.36, 1] }}
        className="absolute inset-0"
      >
        <Image
          src={heroImage.src}
          alt={heroImage.alt}
          fill
          priority
          sizes="100vw"
          className="object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-ink/70 via-ink/30 to-ink" />
        <div className="absolute inset-0 bg-ink/20" />
      </motion.div>

      <div className="relative h-full flex flex-col items-center justify-center text-center px-6">
        <motion.p
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 1.1, ease: [0.22, 1, 0.36, 1] }}
          className="text-stone text-xs md:text-sm tracking-[0.32em] mb-6"
        >
          {t("hero.location")}
        </motion.p>

        <motion.h1
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.1, delay: 1.3, ease: [0.22, 1, 0.36, 1] }}
          className="font-display font-light text-bone leading-[0.95] text-[3.2rem] sm:text-7xl md:text-8xl lg:text-9xl tracking-tight"
        >
          FURUSATO
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 1.6, ease: [0.22, 1, 0.36, 1] }}
          className="mt-5 font-display italic text-stone text-lg md:text-2xl"
        >
          {t("hero.tagline")}
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 1.9, ease: [0.22, 1, 0.36, 1] }}
          className="mt-12 flex flex-col sm:flex-row items-center gap-5"
        >
          <Link
            href="/reservation"
            className="inline-flex items-center justify-center bg-bone text-ink px-9 py-3.5 text-sm tracking-[0.1em] hover:bg-accent transition-colors duration-300 min-w-[220px]"
          >
            {t("hero.ctaReserve")}
          </Link>
          <Link
            href="/menu"
            className="underline-grow inline-flex items-center justify-center text-bone px-9 py-3.5 text-sm tracking-[0.1em] border border-bone/25 hover:border-bone/60 transition-colors duration-300 min-w-[220px]"
          >
            {t("hero.ctaMenu")}
          </Link>
        </motion.div>
      </div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1, delay: 2.3 }}
        className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2"
      >
        <span className="text-[10px] tracking-[0.3em] text-stone">{t("hero.scroll")}</span>
        <span className="w-px h-10 bg-gradient-to-b from-stone to-transparent" />
      </motion.div>
    </section>
  );
}
