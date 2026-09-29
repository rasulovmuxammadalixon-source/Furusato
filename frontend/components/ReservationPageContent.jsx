"use client";

import ReservationForm from "./ReservationForm";
import { useLanguage } from "./LanguageProvider";

export default function ReservationPageContent() {
  const { t } = useLanguage();

  return (
    <div className="container-editorial max-w-2xl">
      <p className="text-stone text-sm tracking-[0.06em] mb-6">{t("reservationPage.eyebrow")}</p>
      <h1 className="font-display font-light text-5xl md:text-6xl text-bone mb-4">
        {t("reservationPage.heading")}
      </h1>
      <p className="text-stone mb-14 max-w-md">{t("reservationPage.intro")}</p>
      <ReservationForm />
    </div>
  );
}
