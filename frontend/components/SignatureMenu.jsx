"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { getMenu } from "@/lib/api";
import { useLanguage } from "./LanguageProvider";

export default function SignatureMenu() {
  const { t, locale } = useLanguage();
  const [dishes, setDishes] = useState([]);

  useEffect(() => {
    let mounted = true;
    getMenu(locale)
      .then((data) => {
        if (mounted) setDishes(data.signature.slice(0, 6));
      })
      .catch(() => {
        // Nothing to feature if the API is unreachable - the section simply hides.
        if (mounted) setDishes([]);
      });
    return () => {
      mounted = false;
    };
  }, [locale]);

  if (dishes.length === 0) return null;

  return (
    <section className="bg-ink py-28 md:py-40">
      <div className="container-editorial">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-15%" }}
          transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
          className="flex flex-col md:flex-row md:items-end md:justify-between gap-6 mb-16 md:mb-20"
        >
          <div>
            <p className="text-stone text-sm tracking-[0.06em] mb-6">{t("signatureMenu.eyebrow")}</p>
            <h2 className="font-display font-light text-4xl md:text-5xl text-bone max-w-lg">
              {t("signatureMenu.heading")}
            </h2>
          </div>
          <Link
            href="/menu"
            className="underline-grow shrink-0 text-sm tracking-[0.1em] text-bone"
          >
            {t("signatureMenu.ctaFull")}
          </Link>
        </motion.div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-16">
          {dishes.map((dish, i) => (
            <motion.div
              key={dish.id}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-10%" }}
              transition={{
                duration: 0.8,
                delay: (i % 3) * 0.12,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="group"
            >
              <div className="relative aspect-[4/5] overflow-hidden">
                {dish.image && (
                  <Image
                    src={dish.image}
                    alt={dish.alt}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    className="object-cover transition-transform duration-700 ease-editorial group-hover:scale-105"
                  />
                )}
                <div className="absolute inset-0 border border-transparent group-hover:border-accent/60 transition-colors duration-500" />
              </div>
              <div className="mt-5 flex items-start justify-between gap-4">
                <div>
                  <h3 className="font-display text-xl text-bone">{dish.name}</h3>
                  <p className="mt-1 text-sm text-stone leading-relaxed max-w-[24ch]">
                    {dish.description}
                  </p>
                </div>
                <span className="text-sm text-stone shrink-0 pt-1">
                  {dish.price}
                </span>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
