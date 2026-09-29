"use client";

import { motion } from "framer-motion";
import { MapPin, Phone, Instagram, Clock } from "lucide-react";
import { restaurant } from "@/lib/data";
import { hoursByLocale } from "@/lib/i18n/content";
import { useLanguage } from "./LanguageProvider";

export default function ContactDetails({ showMap = true }) {
  const { locale } = useLanguage();
  const hours = hoursByLocale[locale] || hoursByLocale.en;

  return (
    <div className="grid grid-cols-1 md:grid-cols-12 gap-12">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-15%" }}
        transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
        className="md:col-span-5"
      >
        <div className="space-y-6 text-stone">
          <div className="flex items-start gap-4">
            <MapPin size={18} className="mt-1 shrink-0 text-accent" />
            <a
              href={restaurant.mapUrl}
              target="_blank"
              rel="noreferrer"
              className="underline-grow leading-relaxed"
            >
              {restaurant.address}
            </a>
          </div>
          <div className="flex items-start gap-4">
            <Clock size={18} className="mt-1 shrink-0 text-accent" />
            <div className="leading-relaxed">
              {hours.map((h) => (
                <p key={h.days}>
                  {h.days} — {h.time}
                </p>
              ))}
            </div>
          </div>
          <div className="flex items-center gap-4">
            <Phone size={18} className="shrink-0 text-accent" />
            <a href={`tel:${restaurant.phone.replace(/\s/g, "")}`} className="underline-grow">
              {restaurant.phone}
            </a>
          </div>
          <div className="flex items-center gap-4">
            <Instagram size={18} className="shrink-0 text-accent" />
            <a
              href={`https://instagram.com/${restaurant.instagram.replace("@", "")}`}
              target="_blank"
              rel="noreferrer"
              className="underline-grow"
            >
              {restaurant.instagram}
            </a>
          </div>
        </div>
      </motion.div>

      {showMap && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-15%" }}
          transition={{ duration: 0.9, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
          className="md:col-span-7 relative min-h-[320px] border border-white/10"
        >
          <iframe
            title="FURUSATO location"
            src={`https://maps.google.com/maps?q=${restaurant.coordinates.lat},${restaurant.coordinates.lng}&z=16&output=embed`}
            className="absolute inset-0 w-full h-full grayscale contrast-125 opacity-80"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        </motion.div>
      )}
    </div>
  );
}
