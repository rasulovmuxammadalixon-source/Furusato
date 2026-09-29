"use client";

import Link from "next/link";
import Image from "next/image";
import { Instagram, Phone, MapPin } from "lucide-react";
import { restaurant } from "@/lib/data";
import { useLanguage } from "./LanguageProvider";

export default function Footer() {
  const { t } = useLanguage();

  return (
    <footer className="bg-charcoal border-t border-white/5">
      <div className="container-editorial py-16 md:py-20 grid grid-cols-1 md:grid-cols-12 gap-12 md:gap-8">
        <div className="md:col-span-4">
          <Image
            src="/logo/furusato-logo.png"
            alt="FURUSATO"
            width={714}
            height={615}
            className="h-14 w-auto object-contain"
          />
          <p className="mt-6 text-stone text-sm leading-relaxed max-w-xs">
            {t("footer.tagline")}
          </p>
          <a
            href={`https://instagram.com/${restaurant.instagram.replace("@", "")}`}
            target="_blank"
            rel="noreferrer"
            aria-label="FURUSATO on Instagram"
            className="mt-6 inline-flex items-center justify-center w-10 h-10 border border-white/15 text-stone hover:text-accent hover:border-accent/60 transition-colors duration-300"
          >
            <Instagram size={17} />
          </a>
        </div>

        <div className="md:col-span-3 md:col-start-6">
          <p className="text-xs tracking-[0.14em] text-stone/70 mb-5">{t("footer.explore")}</p>
          <nav className="flex flex-col gap-3 text-sm text-stone">
            <Link href="/menu" className="underline-grow self-start">{t("footer.menu")}</Link>
            <Link href="/#about" className="underline-grow self-start">{t("footer.about")}</Link>
            <Link href="/gallery" className="underline-grow self-start">{t("footer.gallery")}</Link>
            <Link href="/contact" className="underline-grow self-start">{t("footer.contact")}</Link>
            <Link href="/reservation" className="underline-grow self-start">{t("footer.reserve")}</Link>
          </nav>
        </div>

        <div className="md:col-span-4 md:col-start-9">
          <p className="text-xs tracking-[0.14em] text-stone/70 mb-5">{t("footer.visit")}</p>
          <div className="space-y-4 text-sm text-stone">
            <a
              href={`tel:${restaurant.phone.replace(/\s/g, "")}`}
              className="flex items-start gap-3 underline-grow self-start"
            >
              <Phone size={15} className="mt-0.5 shrink-0 text-accent" />
              {restaurant.phone}
            </a>
            <a
              href={restaurant.mapUrl}
              target="_blank"
              rel="noreferrer"
              className="flex items-start gap-3 underline-grow self-start"
            >
              <MapPin size={15} className="mt-0.5 shrink-0 text-accent" />
              <span className="leading-relaxed">{restaurant.address}</span>
            </a>
          </div>
        </div>
      </div>

      <div className="border-t border-white/5">
        <div className="container-editorial py-6 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-xs text-stone/60 tracking-wide">
            © {new Date().getFullYear()} FURUSATO. {t("footer.rights")}
          </p>
          <p className="text-xs text-stone/60 tracking-wide">
            Niyozbek Yoʻli, Tashkent
          </p>
        </div>
      </div>
    </footer>
  );
}
