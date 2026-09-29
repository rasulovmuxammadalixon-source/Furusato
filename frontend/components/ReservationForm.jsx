"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Check, AlertCircle, Loader2, Minus, Plus } from "lucide-react";
import { createReservation } from "@/lib/api";
import { reservationTimeSlots } from "@/lib/data";
import { useLanguage } from "./LanguageProvider";

const PHONE_DIGIT_COUNT = 9; // e.g. 90 123 4567
const MIN_GUESTS = 1;
const MAX_GUESTS = 12;

// Backend error code -> translation key. Anything else falls back to errorGeneric
// (backend messages are English-only, so they are never shown to guests).
const errorKeyByCode = {
  PAST_RESERVATION: "reservationForm.errorPast",
  TOO_FAR_AHEAD: "reservationForm.errorTooFar",
  RATE_LIMITED: "reservationForm.errorRateLimited",
  NETWORK_ERROR: "reservationForm.errorNetwork",
};

const initialForm = {
  name: "",
  date: "",
  time: "",
  message: "",
};

function formatPhoneDigits(digits) {
  // "901234567" -> "90 123 4567"
  const a = digits.slice(0, 2);
  const b = digits.slice(2, 5);
  const c = digits.slice(5, 9);
  return [a, b, c].filter(Boolean).join(" ");
}

function Field({ label, children }) {
  return (
    <label className="block">
      <span className="block text-xs tracking-[0.08em] text-stone mb-2">
        {label}
      </span>
      {children}
    </label>
  );
}

const inputClasses =
  "w-full bg-transparent border-b border-white/20 focus:border-accent outline-none py-3 text-bone placeholder:text-stone/50 transition-colors duration-300";

export default function ReservationForm() {
  const { t } = useLanguage();
  const [form, setForm] = useState(initialForm);
  const [phoneDigits, setPhoneDigits] = useState("");
  const [guests, setGuests] = useState(2);
  const [status, setStatus] = useState("idle"); // idle | loading | success | error
  const [errorMessage, setErrorMessage] = useState("");

  const update = (key) => (e) =>
    setForm((f) => ({ ...f, [key]: e.target.value }));

  const handlePhoneChange = (e) => {
    const digits = e.target.value.replace(/\D/g, "").slice(0, PHONE_DIGIT_COUNT);
    setPhoneDigits(digits);
  };

  const adjustGuests = (delta) => {
    setGuests((g) => Math.min(MAX_GUESTS, Math.max(MIN_GUESTS, g + delta)));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus("loading");
    setErrorMessage("");

    if (phoneDigits.length !== PHONE_DIGIT_COUNT) {
      setStatus("error");
      setErrorMessage(t("reservationForm.errorIncomplete"));
      return;
    }

    try {
      await createReservation({
        ...form,
        phone: `+998 ${formatPhoneDigits(phoneDigits)}`,
        guests,
      });
      setStatus("success");
      setForm(initialForm);
      setPhoneDigits("");
      setGuests(2);
    } catch (err) {
      setStatus("error");
      setErrorMessage(t(errorKeyByCode[err?.code] || "reservationForm.errorGeneric"));
    }
  };

  if (status === "success") {
    return (
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        className="border border-accent/40 px-8 py-10"
      >
        <Check className="text-accent mb-4" size={28} />
        <h2 className="font-display text-2xl text-bone mb-2">
          {t("reservationForm.successTitle")}
        </h2>
        <p className="text-stone leading-relaxed">{t("reservationForm.successBody")}</p>
        <button
          onClick={() => setStatus("idle")}
          className="underline-grow mt-8 text-sm tracking-[0.08em] text-bone"
        >
          {t("reservationForm.another")}
        </button>
      </motion.div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-10">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-10">
        <Field label={t("reservationForm.name")}>
          <input
            required
            type="text"
            value={form.name}
            onChange={update("name")}
            placeholder={t("reservationForm.namePlaceholder")}
            className={inputClasses}
          />
        </Field>

        <Field label={t("reservationForm.phone")}>
          <div className={`flex items-center ${inputClasses} py-0`}>
            <span className="text-bone/70 pr-2 select-none border-r border-white/15 mr-2">
              +998
            </span>
            <input
              required
              type="tel"
              inputMode="numeric"
              autoComplete="tel-national"
              value={formatPhoneDigits(phoneDigits)}
              onChange={handlePhoneChange}
              placeholder={t("reservationForm.phonePlaceholder")}
              className="flex-1 bg-transparent outline-none py-3 text-bone placeholder:text-stone/50"
            />
          </div>
          <span className="block mt-1.5 text-xs text-stone/60">
            {phoneDigits.length}/{PHONE_DIGIT_COUNT} {t("reservationForm.digitsCounter")}
          </span>
        </Field>

        <Field label={t("reservationForm.date")}>
          <input
            required
            type="date"
            value={form.date}
            onChange={update("date")}
            className={`${inputClasses} [color-scheme:dark]`}
          />
        </Field>

        <Field label={t("reservationForm.time")}>
          <select
            required
            value={form.time}
            onChange={update("time")}
            className={`${inputClasses} [color-scheme:dark]`}
          >
            <option value="" disabled className="bg-ink">
              {t("reservationForm.selectTime")}
            </option>
            {reservationTimeSlots.map((group) => (
              <optgroup
                key={group.label}
                label={group.label === "Lunch" ? t("reservationForm.lunch") : t("reservationForm.dinner")}
                className="bg-ink"
              >
                {group.times.map((time) => (
                  <option key={time} value={time} className="bg-ink">
                    {time}
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
        </Field>

        <Field label={t("reservationForm.guests")}>
          <div className="flex items-center gap-5 py-1.5">
            <button
              type="button"
              onClick={() => adjustGuests(-1)}
              disabled={guests <= MIN_GUESTS}
              aria-label="Decrease guests"
              className="w-9 h-9 flex items-center justify-center border border-white/20 text-bone hover:border-accent hover:text-accent transition-colors duration-300 disabled:opacity-30 disabled:hover:border-white/20 disabled:hover:text-bone"
            >
              <Minus size={14} />
            </button>
            <span className="font-display text-2xl text-bone w-6 text-center tabular-nums">
              {guests}
            </span>
            <button
              type="button"
              onClick={() => adjustGuests(1)}
              disabled={guests >= MAX_GUESTS}
              aria-label="Increase guests"
              className="w-9 h-9 flex items-center justify-center border border-white/20 text-bone hover:border-accent hover:text-accent transition-colors duration-300 disabled:opacity-30 disabled:hover:border-white/20 disabled:hover:text-bone"
            >
              <Plus size={14} />
            </button>
          </div>
        </Field>

        <Field label={t("reservationForm.message")}>
          <input
            type="text"
            value={form.message}
            onChange={update("message")}
            placeholder={t("reservationForm.messagePlaceholder")}
            className={inputClasses}
          />
        </Field>
      </div>

      <AnimatePresence>
        {status === "error" && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            className="flex items-start gap-3 text-sm text-accent"
          >
            <AlertCircle size={18} className="mt-0.5 shrink-0" />
            <p>{errorMessage}</p>
          </motion.div>
        )}
      </AnimatePresence>

      <button
        type="submit"
        disabled={status === "loading"}
        className="inline-flex items-center justify-center gap-3 bg-bone text-ink px-10 py-4 text-sm tracking-[0.1em] hover:bg-accent transition-colors duration-300 disabled:opacity-60 disabled:cursor-wait min-w-[220px]"
      >
        {status === "loading" && <Loader2 size={16} className="animate-spin" />}
        {status === "loading" ? t("reservationForm.sending") : t("reservationForm.submit")}
      </button>
    </form>
  );
}
