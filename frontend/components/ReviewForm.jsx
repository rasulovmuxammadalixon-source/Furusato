"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Check, AlertCircle, Loader2, Star } from "lucide-react";
import { createReview } from "@/lib/api";
import { useLanguage } from "./LanguageProvider";

const MIN_COMMENT = 10;
const MAX_COMMENT = 600;

const errorKeyByCode = {
  RATE_LIMITED: "reviews.errorRateLimited",
  NETWORK_ERROR: "reviews.errorNetwork",
};

const inputClasses =
  "w-full bg-transparent border-b border-white/20 focus:border-accent outline-none py-3 text-bone placeholder:text-stone/50 transition-colors duration-300";

function Field({ label, children }) {
  return (
    <label className="block">
      <span className="block text-xs tracking-[0.08em] text-stone mb-2">{label}</span>
      {children}
    </label>
  );
}

export default function ReviewForm({ onDone, onSubmitted }) {
  const { t } = useLanguage();
  const [name, setName] = useState("");
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  const [comment, setComment] = useState("");
  const [website, setWebsite] = useState(""); // honeypot: real users never see or fill it
  const [status, setStatus] = useState("idle"); // idle | loading | success | error
  const [errorMessage, setErrorMessage] = useState("");

  const shown = hover || rating;
  const labels = t("reviews.ratingLabels");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage("");

    if (!rating) {
      setStatus("error");
      setErrorMessage(t("reviews.errorRating"));
      return;
    }
    if (comment.trim().length < MIN_COMMENT) {
      setStatus("error");
      setErrorMessage(t("reviews.errorShort"));
      return;
    }

    setStatus("loading");
    try {
      await createReview({ name, rating, comment, website });
      setStatus("success");
      onSubmitted?.();
    } catch (err) {
      setStatus("error");
      setErrorMessage(t(errorKeyByCode[err?.code] || "reviews.errorGeneric"));
    }
  };

  if (status === "success") {
    return (
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        className="py-6"
      >
        <Check className="text-accent mb-4" size={28} />
        <h3 className="font-display text-2xl text-bone mb-2">{t("reviews.successTitle")}</h3>
        <p className="text-stone leading-relaxed">{t("reviews.successBody")}</p>
        <button onClick={onDone} className="underline-grow mt-8 text-sm tracking-[0.08em] text-bone">
          {t("reviews.close")}
        </button>
      </motion.div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-8" noValidate>
      <div>
        <h3 className="font-display font-light text-3xl text-bone">{t("reviews.formTitle")}</h3>
        <p className="mt-2 text-sm text-stone">{t("reviews.formSubtitle")}</p>
      </div>

      <fieldset>
        <legend className="block text-xs tracking-[0.08em] text-stone mb-3">
          {t("reviews.rating")}
        </legend>
        <div className="flex items-center gap-4">
          <div className="flex gap-1" onMouseLeave={() => setHover(0)}>
            {[1, 2, 3, 4, 5].map((n) => (
              <label
                key={n}
                className="cursor-pointer p-0.5"
                onMouseEnter={() => setHover(n)}
              >
                <input
                  type="radio"
                  name="rating"
                  value={n}
                  checked={rating === n}
                  onChange={() => setRating(n)}
                  className="sr-only peer"
                  aria-label={`${n} / 5`}
                />
                <Star
                  size={30}
                  strokeWidth={1.5}
                  className={`transition-colors duration-200 peer-focus-visible:outline peer-focus-visible:outline-1 peer-focus-visible:outline-accent ${
                    n <= shown ? "text-accent fill-accent" : "text-white/25"
                  }`}
                />
              </label>
            ))}
          </div>
          <span className="text-sm text-stone min-h-[1.25rem]">{shown ? labels[shown - 1] : ""}</span>
        </div>
      </fieldset>

      <Field label={t("reviews.name")}>
        <input
          required
          type="text"
          maxLength={60}
          autoComplete="given-name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder={t("reviews.namePlaceholder")}
          className={inputClasses}
        />
      </Field>

      <Field label={t("reviews.comment")}>
        <textarea
          required
          rows={5}
          maxLength={MAX_COMMENT}
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder={t("reviews.commentPlaceholder")}
          className={`${inputClasses} resize-none`}
        />
        <span className="block mt-1.5 text-xs text-stone/60 text-right tabular-nums">
          {comment.length}/{MAX_COMMENT}
        </span>
      </Field>

      {/* Honeypot */}
      <input
        type="text"
        name="website"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        value={website}
        onChange={(e) => setWebsite(e.target.value)}
        className="absolute -left-[9999px] w-px h-px opacity-0"
      />

      <AnimatePresence>
        {status === "error" && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            role="alert"
            className="flex items-start gap-3 text-sm text-accent"
          >
            <AlertCircle size={18} className="mt-0.5 shrink-0" />
            <p>{errorMessage}</p>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex flex-wrap items-center gap-6">
        <button
          type="submit"
          disabled={status === "loading"}
          className="inline-flex items-center justify-center gap-3 bg-bone text-ink px-10 py-4 text-sm tracking-[0.1em] hover:bg-accent transition-colors duration-300 disabled:opacity-60 disabled:cursor-wait min-w-[200px]"
        >
          {status === "loading" && <Loader2 size={16} className="animate-spin" />}
          {status === "loading" ? t("reviews.sending") : t("reviews.submit")}
        </button>
        <button
          type="button"
          onClick={onDone}
          className="text-sm tracking-[0.08em] text-stone hover:text-bone transition-colors duration-200"
        >
          {t("reviews.cancel")}
        </button>
      </div>
    </form>
  );
}
