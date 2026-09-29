"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { MapPin, Phone, Clock } from "lucide-react";
import { restaurant } from "@/lib/data";
import { useLanguage } from "./LanguageProvider";

export default function Location() {
  const { t } = useLanguage();

  return (
    <section id="location" className="bg-ink py-28 md:py-36">
      <div className="container-editorial grid grid-cols-1 md:grid-cols-12 gap-12 items-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-15%" }}
          transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
          className="md:col-span-7"
        >
          <p className="text-stone text-sm tracking-[0.06em] mb-6">{t("location.eyebrow")}</p>
          <h2 className="font-display font-light text-4xl md:text-5xl text-bone mb-10">
            {restaurant.name}
          </h2>

          <div className="space-y-5 text-stone">
            <div className="flex items-start gap-4">
              <MapPin size={18} className="mt-1 shrink-0 text-accent" />
              <p className="leading-relaxed">{restaurant.address}</p>
            </div>
            <div className="flex items-start gap-4">
              <Clock size={18} className="mt-1 shrink-0 text-accent" />
              <p className="leading-relaxed">
                {t("location.hours")}
                <br />
                {t("location.closed")}
              </p>
            </div>
            <div className="flex items-center gap-4">
              <Phone size={18} className="shrink-0 text-accent" />
              <a href={`tel:${restaurant.phone.replace(/\s/g, "")}`} className="underline-grow">
                {restaurant.phone}
              </a>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-15%" }}
          transition={{ duration: 0.9, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
          className="md:col-span-5 md:justify-self-end"
        >
          <Link
            href="/contact"
            className="inline-flex items-center justify-center border border-bone/25 px-9 py-3.5 text-sm tracking-[0.1em] text-bone hover:border-accent hover:text-accent transition-colors duration-300"
          >
            {t("location.cta")}
          </Link>
        </motion.div>
      </div>
    </section>
  );
}
