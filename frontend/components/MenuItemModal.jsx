"use client";

import { useEffect } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { X, Star } from "lucide-react";

export default function MenuItemModal({ item, onClose }) {
  useEffect(() => {
    if (!item) return;
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [item, onClose]);

  return (
    <AnimatePresence>
      {item && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
          className="fixed inset-0 z-[60] bg-ink/90 backdrop-blur-sm flex items-center justify-center p-4 md:p-10"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            className="relative w-full max-w-3xl max-h-[88vh] overflow-y-auto bg-charcoal border border-white/10 grid grid-cols-1 sm:grid-cols-2"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={onClose}
              aria-label="Close"
              className="absolute top-4 right-4 z-10 w-9 h-9 flex items-center justify-center bg-ink/70 text-bone/90 hover:text-accent transition-colors"
            >
              <X size={18} />
            </button>

            <div className="relative aspect-[4/3] sm:aspect-auto sm:min-h-full">
              <Image
                src={item.image}
                alt={item.name}
                fill
                sizes="(max-width: 640px) 100vw, 480px"
                className="object-cover"
              />
            </div>

            <div className="p-6 sm:p-8 flex flex-col">
              {item.rating && (
                <div className="flex items-center gap-1.5 text-sm text-stone mb-4">
                  <Star size={14} className="fill-accent text-accent" />
                  {item.rating.toFixed(1)}
                </div>
              )}

              <h3 className="font-display text-3xl text-bone leading-tight">{item.name}</h3>

              <p className="mt-4 text-stone leading-relaxed">{item.description}</p>

              <div className="mt-auto pt-8 flex items-center justify-between">
                <span className="text-xs tracking-[0.1em] uppercase text-stone/60">
                  {item.categoryLabel}
                </span>
                <span className="font-display text-2xl text-bone">{item.price}</span>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
