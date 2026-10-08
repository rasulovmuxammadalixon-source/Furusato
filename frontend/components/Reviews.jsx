"use client";

import { useCallback, useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, CornerDownRight, Loader2 } from "lucide-react";
import { getReviews } from "@/lib/api";
import { useLanguage } from "./LanguageProvider";
import Stars from "./Stars";
import ReviewForm from "./ReviewForm";

const PAGE_SIZE = 6;
const dateLocale = { en: "en-GB", ru: "ru-RU", ja: "ja-JP" };

function formatDate(iso, locale) {
  try {
    return new Intl.DateTimeFormat(dateLocale[locale] || "en-GB", {
      month: "long",
      year: "numeric",
    }).format(new Date(iso));
  } catch {
    return "";
  }
}

function ReviewCard({ review, locale, t, index }) {
  return (
    <motion.article
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-8%" }}
      transition={{ duration: 0.8, delay: (index % 3) * 0.1, ease: [0.22, 1, 0.36, 1] }}
      className="border border-white/10 p-7 flex flex-col"
    >
      <Stars value={review.rating} size={15} />
      <p className="mt-5 text-bone/90 leading-relaxed break-words flex-1">{review.comment}</p>

      {review.reply && (
        <div className="mt-6 border-l border-accent/40 pl-4">
          <p className="flex items-center gap-1.5 text-xs tracking-[0.08em] text-accent mb-1.5">
            <CornerDownRight size={12} />
            {t("reviews.replyLabel")}
          </p>
          <p className="text-sm text-stone leading-relaxed break-words">{review.reply}</p>
        </div>
      )}

      <footer className="mt-6 pt-5 border-t border-white/10 flex items-center gap-3">
        <span
          aria-hidden="true"
          className="w-9 h-9 rounded-full border border-white/20 flex items-center justify-center font-display text-bone"
        >
          {review.name.trim().charAt(0).toUpperCase()}
        </span>
        <div className="min-w-0">
          <p className="text-sm text-bone truncate">{review.name}</p>
          <p className="text-xs text-stone/70">{formatDate(review.createdAt, locale)}</p>
        </div>
      </footer>
    </motion.article>
  );
}

function Distribution({ summary }) {
  return (
    <ul className="space-y-2 w-full max-w-[260px]" aria-hidden="true">
      {[5, 4, 3, 2, 1].map((n) => {
        const count = summary.distribution?.[n] || 0;
        const pct = summary.count ? (count / summary.count) * 100 : 0;
        return (
          <li key={n} className="flex items-center gap-3 text-xs text-stone">
            <span className="w-2 tabular-nums">{n}</span>
            <span className="flex-1 h-px bg-white/10 relative">
              <span
                className="absolute left-0 -top-px h-[3px] bg-accent"
                style={{ width: `${pct}%` }}
              />
            </span>
            <span className="w-6 text-right tabular-nums">{count}</span>
          </li>
        );
      })}
    </ul>
  );
}

export default function Reviews() {
  const { t, locale } = useLanguage();
  const [reviews, setReviews] = useState([]);
  const [summary, setSummary] = useState({ average: 0, count: 0, distribution: {} });
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [state, setState] = useState("loading"); // loading | ready | error
  const [loadingMore, setLoadingMore] = useState(false);
  const [formOpen, setFormOpen] = useState(false);

  useEffect(() => {
    let mounted = true;
    getReviews({ page: 1, limit: PAGE_SIZE })
      .then((r) => {
        if (!mounted) return;
        setReviews(r.items);
        setSummary(r.summary);
        setPage(r.page);
        setTotalPages(r.totalPages);
        setState("ready");
      })
      .catch(() => mounted && setState("error"));
    return () => {
      mounted = false;
    };
  }, []);

  const loadMore = useCallback(async () => {
    setLoadingMore(true);
    try {
      const r = await getReviews({ page: page + 1, limit: PAGE_SIZE });
      setReviews((prev) => {
        const seen = new Set(prev.map((x) => x.id));
        return [...prev, ...r.items.filter((x) => !seen.has(x.id))];
      });
      setPage(r.page);
      setTotalPages(r.totalPages);
    } catch {
      // keep what we have; the button stays so the guest can retry
    } finally {
      setLoadingMore(false);
    }
  }, [page]);

  // Close the dialog on Escape and lock page scroll while it is open.
  useEffect(() => {
    if (!formOpen) return;
    const onKey = (e) => e.key === "Escape" && setFormOpen(false);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [formOpen]);

  // If the API is down there's nothing honest to show - hide the section like SignatureMenu does.
  if (state === "error") return null;

  const hasReviews = reviews.length > 0;

  return (
    <section id="reviews" className="bg-charcoal py-28 md:py-40 scroll-mt-20">
      <div className="container-editorial">
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_auto] gap-12 lg:gap-24 items-end mb-16 md:mb-20">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-15%" }}
            transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
          >
            <p className="text-stone text-sm tracking-[0.06em] mb-6">{t("reviews.eyebrow")}</p>
            <h2 className="font-display font-light text-4xl md:text-5xl text-bone max-w-lg">
              {t("reviews.heading")}
            </h2>
            <button
              onClick={() => setFormOpen(true)}
              className="mt-10 inline-flex items-center justify-center border border-accent/60 text-accent px-8 py-3.5 text-sm tracking-[0.1em] hover:bg-accent hover:text-ink transition-colors duration-300"
            >
              {t("reviews.writeCta")}
            </button>
          </motion.div>

          {hasReviews && summary.count > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-15%" }}
              transition={{ duration: 0.9, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
              className="flex flex-col sm:flex-row lg:flex-row items-start sm:items-center gap-8 sm:gap-12"
            >
              <div>
                <p className="font-display font-light text-7xl text-bone leading-none tabular-nums">
                  {summary.average.toFixed(1)}
                </p>
                <Stars value={summary.average} size={18} className="mt-4" />
                <p className="mt-3 text-xs text-stone tracking-[0.04em]">
                  {t("reviews.totalLabel")}: {summary.count}
                </p>
              </div>
              <Distribution summary={summary} />
            </motion.div>
          )}
        </div>

        {state === "loading" && <p className="text-stone text-sm">{t("reviews.loading")}</p>}

        {state === "ready" && !hasReviews && (
          <p className="text-stone border border-white/10 px-6 py-12 text-center">
            {t("reviews.empty")}
          </p>
        )}

        {hasReviews && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {reviews.map((r, i) => (
              <ReviewCard key={r.id} review={r} locale={locale} t={t} index={i} />
            ))}
          </div>
        )}

        {page < totalPages && (
          <div className="mt-12 text-center">
            <button
              onClick={loadMore}
              disabled={loadingMore}
              className="underline-grow inline-flex items-center gap-2 text-sm tracking-[0.1em] text-bone disabled:opacity-50"
            >
              {loadingMore && <Loader2 size={14} className="animate-spin" />}
              {t("reviews.showMore")}
            </button>
          </div>
        )}
      </div>

      <AnimatePresence>
        {formOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 z-[70] bg-ink/90 backdrop-blur-sm overflow-y-auto"
            onMouseDown={(e) => e.target === e.currentTarget && setFormOpen(false)}
          >
            <div className="min-h-full flex items-center justify-center p-4 sm:p-8 pointer-events-none">
              <motion.div
                role="dialog"
                aria-modal="true"
                aria-label={t("reviews.formTitle")}
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 24 }}
                transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                className="relative pointer-events-auto w-full max-w-xl bg-charcoal border border-white/10 p-7 sm:p-10"
              >
                <button
                  onClick={() => setFormOpen(false)}
                  aria-label={t("reviews.close")}
                  className="absolute top-4 right-4 text-stone hover:text-bone transition-colors duration-200"
                >
                  <X size={20} />
                </button>
                <ReviewForm onDone={() => setFormOpen(false)} />
              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
