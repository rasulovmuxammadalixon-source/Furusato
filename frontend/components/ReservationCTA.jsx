"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { useLanguage } from "./LanguageProvider";

export default function ReservationCTA() {
  const { t } = useLanguage();

  return (
    <section className="bg-charcoal py-28 md:py-36">
      <div className="container-editorial text-center">
        <motion.p
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-15%" }}
          transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
          className="text-stone text-sm tracking-[0.06em] mb-6"
        >
          {t("reservationCta.eyebrow")}
        </motion.p>
        <motion.h2
          initial={{ opacity: 0, y: 22 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-15%" }}
          transition={{ duration: 1, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
          className="font-display font-light text-4xl sm:text-5xl md:text-6xl text-bone"
        >
          {t("reservationCta.heading")}
        </motion.h2>
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-15%" }}
          transition={{ duration: 0.9, delay: 0.25, ease: [0.22, 1, 0.36, 1] }}
        >
          <Link
            href="/reservation"
            className="inline-flex items-center justify-center bg-bone text-ink px-10 py-4 mt-10 text-sm tracking-[0.1em] hover:bg-accent transition-colors duration-300"
          >
            {t("reservationCta.cta")}
          </Link>
          <p className="mt-6 text-stone text-sm">{t("reservationCta.note")}</p>
        </motion.div>
      </div>
    </section>
  );
}
