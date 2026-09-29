"use client";

import Link from "next/link";
import ContactDetails from "./ContactDetails";
import { useLanguage } from "./LanguageProvider";

export default function ContactPageContent() {
  const { t } = useLanguage();

  return (
    <div className="container-editorial">
      <div className="mb-16 md:mb-20">
        <p className="text-stone text-sm tracking-[0.06em] mb-6">{t("contactPage.eyebrow")}</p>
        <h1 className="font-display font-light text-5xl md:text-7xl text-bone max-w-2xl">
          {t("contactPage.heading")}
        </h1>
        <p className="mt-6 text-stone max-w-md">{t("contactPage.intro")}</p>
        <Link
          href="/reservation"
          className="underline-grow inline-flex items-center gap-2 mt-6 text-sm tracking-[0.1em] text-bone"
        >
          {t("contactPage.cta")}
        </Link>
      </div>

      <ContactDetails />
    </div>
  );
}
