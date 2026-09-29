"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { Star } from "lucide-react";
import { getMenu } from "@/lib/api";
import { useLanguage } from "./LanguageProvider";
import MenuItemModal from "./MenuItemModal";

export default function MenuList() {
  const [categories, setCategories] = useState([]);
  const [activeId, setActiveId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [selected, setSelected] = useState(null);
  const { t, locale } = useLanguage();

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    setFailed(false);
    getMenu(locale)
      .then((data) => {
        if (!mounted) return;
        setCategories(data.categories);
        setActiveId((current) =>
          data.categories.some((c) => c.id === current) ? current : data.categories[0]?.id ?? null
        );
      })
      .catch(() => {
        if (mounted) setFailed(true);
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, [locale]);

  const active = categories.find((c) => c.id === activeId);

  return (
    <div className="container-editorial">
      <div className="mb-16 md:mb-20">
        <p className="text-stone text-sm tracking-[0.06em] mb-6">{t("menuPage.eyebrow")}</p>
        <h1 className="font-display font-light text-5xl md:text-7xl text-bone">
          {t("menuPage.heading")}
          <br className="hidden sm:block" /> {t("menuPage.headingBreak")}
        </h1>
      </div>

      {loading ? (
        <p className="text-stone text-sm">{t("menuPage.loading")}</p>
      ) : failed ? (
        <p className="text-stone text-sm">{t("menuPage.error")}</p>
      ) : (
        <>
          <div className="flex flex-wrap gap-x-8 gap-y-3 mb-14 border-b border-white/10 pb-8">
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setActiveId(cat.id)}
                className={`text-sm tracking-[0.08em] pb-1 transition-colors duration-300 ${
                  activeId === cat.id
                    ? "text-accent border-b border-accent"
                    : "text-stone hover:text-bone"
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={activeId}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-x-5 gap-y-10 md:gap-x-6 md:gap-y-14"
            >
              {active?.items.map((item, i) => (
                <motion.button
                  key={item.id || item.name}
                  onClick={() => setSelected({ ...item, categoryLabel: active.label })}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: (i % 8) * 0.05, ease: [0.22, 1, 0.36, 1] }}
                  className="group text-left"
                >
                  <div className="relative aspect-[4/5] overflow-hidden bg-charcoal">
                    {item.image ? (
                      <Image
                        src={item.image}
                        alt={item.name}
                        fill
                        sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 22vw"
                        className="object-cover transition-transform duration-700 ease-editorial group-hover:scale-105"
                      />
                    ) : (
                      <div className="absolute inset-0 flex items-center justify-center text-stone/30 text-xs">
                        {active.label}
                      </div>
                    )}
                    <div className="absolute inset-0 border border-transparent group-hover:border-accent/60 transition-colors duration-500" />
                  </div>
                  <div className="mt-3">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-display text-base md:text-lg text-bone leading-snug">
                        {item.name}
                      </h3>
                      {item.rating && (
                        <span className="flex items-center gap-1 text-xs text-stone shrink-0 pt-0.5">
                          <Star size={11} className="fill-accent text-accent" />
                          {item.rating.toFixed(1)}
                        </span>
                      )}
                    </div>
                    <div className="mt-1 flex items-baseline justify-between gap-2">
                      <p className="text-xs text-stone/70 leading-relaxed line-clamp-1">
                        {item.description}
                      </p>
                      <span className="text-xs text-stone shrink-0">{item.price}</span>
                    </div>
                  </div>
                </motion.button>
              ))}
            </motion.div>
          </AnimatePresence>
        </>
      )}

      <MenuItemModal item={selected} onClose={() => setSelected(null)} />
    </div>
  );
}
