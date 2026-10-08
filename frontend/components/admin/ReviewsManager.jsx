"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Trash2, Check, EyeOff, MessageSquareReply } from "lucide-react";
import { listReviews, updateReview, deleteReview, REVIEW_STATUSES } from "@/lib/adminApi";
import Stars from "@/components/Stars";

// Same list approach as ReservationsManager: div rows (not <table>+motion.tr)
// so framer-motion exit animations don't fight the browser's table layout.

const statusStyles = {
  PENDING: "text-stone border-white/20",
  APPROVED: "text-accent border-accent/40",
  HIDDEN: "text-stone/50 border-white/10",
};

const statusLabel = (s) => s.charAt(0) + s.slice(1).toLowerCase();

function formatSubmitted(iso) {
  if (!iso) return "—";
  try {
    return new Intl.DateTimeFormat("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

function ReplyEditor({ review, busy, onSave, onCancel }) {
  const [text, setText] = useState(review.reply);
  return (
    <div className="mt-4 border-l border-accent/40 pl-4">
      <label className="block text-xs tracking-[0.06em] text-stone mb-2">
        Public reply from the restaurant
      </label>
      <textarea
        autoFocus
        rows={3}
        maxLength={500}
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Thank the guest, address a concern…"
        className="w-full bg-transparent border border-white/15 focus:border-accent outline-none p-3 text-sm text-bone placeholder:text-stone/40 resize-none"
      />
      <div className="mt-3 flex items-center gap-5 text-sm">
        <button
          onClick={() => onSave(text.trim())}
          disabled={busy}
          className="border border-accent/50 text-accent px-4 py-1.5 tracking-[0.06em] hover:bg-accent hover:text-ink transition-colors duration-200 disabled:opacity-40"
        >
          {text.trim() ? "Save reply" : review.reply ? "Remove reply" : "Save reply"}
        </button>
        <button onClick={onCancel} className="text-stone hover:text-bone transition-colors duration-200">
          Cancel
        </button>
        <span className="ml-auto text-xs text-stone/50 tabular-nums">{text.length}/500</span>
      </div>
    </div>
  );
}

export default function ReviewsManager() {
  const [reviews, setReviews] = useState([]);
  const [filter, setFilter] = useState(""); // "" = all statuses
  const [ratingFilter, setRatingFilter] = useState(0); // 0 = any
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [counts, setCounts] = useState({});
  const [average, setAverage] = useState(0);
  const [loading, setLoading] = useState(true);
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState(null);
  const [replyingId, setReplyingId] = useState(null);
  const latestRequest = useRef(0);

  const fetchPage = useCallback(
    async (pageToLoad, append) => {
      const requestId = ++latestRequest.current;
      setLoading(true);
      setError("");
      try {
        const result = await listReviews({
          status: filter || undefined,
          rating: ratingFilter || undefined,
          page: pageToLoad,
        });
        if (requestId !== latestRequest.current) return;
        setReviews((prev) => (append ? [...prev, ...result.items] : result.items));
        setPage(result.page);
        setTotalPages(result.totalPages);
        setTotal(result.total);
        setCounts(result.counts);
        setAverage(result.average);
        setLoaded(true);
      } catch (err) {
        if (requestId !== latestRequest.current) return;
        setError(err?.message || "Couldn't load reviews.");
      } finally {
        if (requestId === latestRequest.current) setLoading(false);
      }
    },
    [filter, ratingFilter]
  );

  useEffect(() => {
    fetchPage(1, false);
  }, [fetchPage]);

  const bumpCounts = (from, to) =>
    setCounts((c) => ({
      ...c,
      [from]: Math.max(0, (c[from] || 0) - 1),
      ...(to ? { [to]: (c[to] || 0) + 1 } : {}),
    }));

  const save = async (r, patch) => {
    setBusyId(r.id);
    setError("");
    try {
      const saved = await updateReview(r.id, patch);
      const leavesFilter = filter && saved.status !== filter;
      setReviews((list) =>
        leavesFilter ? list.filter((x) => x.id !== r.id) : list.map((x) => (x.id === r.id ? saved : x))
      );
      if (leavesFilter) setTotal((t) => Math.max(0, t - 1));
      if (saved.status !== r.status) bumpCounts(r.status, saved.status);
      return true;
    } catch (err) {
      setError(err?.message || "Couldn't update the review.");
      return false;
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (r) => {
    if (!window.confirm(`Delete the review from ${r.name}? This can't be undone.`)) return;
    setBusyId(r.id);
    setError("");
    try {
      await deleteReview(r.id);
      setReviews((list) => list.filter((x) => x.id !== r.id));
      setTotal((t) => Math.max(0, t - 1));
      bumpCounts(r.status, null);
    } catch (err) {
      setError(err?.message || "Couldn't delete the review.");
    } finally {
      setBusyId(null);
    }
  };

  const allCount = REVIEW_STATUSES.reduce((sum, s) => sum + (counts[s] || 0), 0);

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4 mb-10">
        <div>
          <p className="text-stone text-sm tracking-[0.06em] mb-2">Admin</p>
          <h1 className="font-display font-light text-3xl md:text-4xl text-bone">Reviews</h1>
        </div>
        {loaded && counts.APPROVED > 0 && (
          <div className="flex items-center gap-3">
            <span className="font-display text-3xl text-bone tabular-nums">{average.toFixed(1)}</span>
            <div>
              <Stars value={average} size={14} />
              <p className="text-xs text-stone mt-1">{counts.APPROVED} published</p>
            </div>
          </div>
        )}
      </div>

      {loaded && counts.PENDING > 0 && filter !== "PENDING" && (
        <button
          onClick={() => setFilter("PENDING")}
          className="mb-8 w-full text-left border border-accent/40 text-accent px-5 py-3 text-sm hover:bg-accent/5 transition-colors duration-200"
        >
          {counts.PENDING} new {counts.PENDING === 1 ? "review is" : "reviews are"} waiting for approval — review now
        </button>
      )}

      <div className="flex flex-wrap items-center gap-x-6 gap-y-3 mb-8 border-b border-white/10 pb-6">
        {["", ...REVIEW_STATUSES].map((status) => (
          <button
            key={status || "all"}
            onClick={() => setFilter(status)}
            className={`text-sm tracking-[0.06em] pb-1 transition-colors duration-200 ${
              filter === status ? "text-accent border-b border-accent" : "text-stone hover:text-bone"
            }`}
          >
            {status ? statusLabel(status) : "All"}
            {loaded && (
              <span className="ml-1.5 text-xs text-stone/50 tabular-nums">
                {status ? counts[status] || 0 : allCount}
              </span>
            )}
          </button>
        ))}

        <select
          value={ratingFilter}
          onChange={(e) => setRatingFilter(Number(e.target.value))}
          aria-label="Filter by rating"
          className="ml-auto text-xs tracking-[0.06em] bg-transparent border border-white/20 text-stone px-2 py-1.5 outline-none cursor-pointer [color-scheme:dark]"
        >
          <option value={0} className="bg-ink">Any rating</option>
          {[5, 4, 3, 2, 1].map((n) => (
            <option key={n} value={n} className="bg-ink">
              {n} {n === 1 ? "star" : "stars"}
            </option>
          ))}
        </select>
      </div>

      {error && <p className="mb-6 text-sm text-accent">{error}</p>}
      {!loaded && loading && <p className="text-stone text-sm">Loading…</p>}

      {loaded && reviews.length === 0 && (
        <p className="text-stone text-sm border border-white/10 px-6 py-10 text-center">
          {filter || ratingFilter
            ? "No reviews match this filter."
            : "No reviews yet. Guest reviews from the website will appear here for approval."}
        </p>
      )}

      {reviews.length > 0 && (
        <div className="border border-white/10 divide-y divide-white/5">
          <AnimatePresence initial={false}>
            {reviews.map((r) => (
              <motion.div
                key={r.id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.25 }}
                className="px-5 py-5 text-sm"
              >
                <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-3">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                      <span className="text-bone">{r.name}</span>
                      <Stars value={r.rating} size={13} />
                      <span
                        className={`text-[11px] tracking-[0.08em] uppercase border px-2 py-0.5 ${statusStyles[r.status] || ""}`}
                      >
                        {statusLabel(r.status)}
                      </span>
                    </div>
                    <p className="text-xs text-stone/50 mt-1">{formatSubmitted(r.createdAt)}</p>
                  </div>

                  <div className="flex items-center gap-1">
                    {r.status !== "APPROVED" && (
                      <button
                        onClick={() => save(r, { status: "APPROVED" })}
                        disabled={busyId === r.id}
                        title="Approve — show on the website"
                        className="flex items-center gap-1.5 px-3 py-1.5 text-accent hover:bg-accent/10 transition-colors duration-200 disabled:opacity-40"
                      >
                        <Check size={15} /> Approve
                      </button>
                    )}
                    {r.status !== "HIDDEN" && (
                      <button
                        onClick={() => save(r, { status: "HIDDEN" })}
                        disabled={busyId === r.id}
                        title="Hide from the website (keeps the review)"
                        className="flex items-center gap-1.5 px-3 py-1.5 text-stone hover:text-bone hover:bg-white/5 transition-colors duration-200 disabled:opacity-40"
                      >
                        <EyeOff size={15} />
                        {r.status === "PENDING" ? "Reject" : "Hide"}
                      </button>
                    )}
                    <button
                      onClick={() => setReplyingId(replyingId === r.id ? null : r.id)}
                      disabled={busyId === r.id}
                      title="Reply publicly"
                      className="flex items-center gap-1.5 px-3 py-1.5 text-stone hover:text-bone hover:bg-white/5 transition-colors duration-200 disabled:opacity-40"
                    >
                      <MessageSquareReply size={15} /> {r.reply ? "Edit reply" : "Reply"}
                    </button>
                    <button
                      onClick={() => handleDelete(r)}
                      disabled={busyId === r.id}
                      aria-label="Delete review"
                      title="Delete permanently"
                      className="p-2 text-stone hover:text-accent transition-colors duration-200 disabled:opacity-40"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>

                <p className={`mt-3 leading-relaxed break-words ${r.status === "HIDDEN" ? "text-stone/50" : "text-bone/90"}`}>
                  {r.comment}
                </p>

                {replyingId === r.id ? (
                  <ReplyEditor
                    review={r}
                    busy={busyId === r.id}
                    onCancel={() => setReplyingId(null)}
                    onSave={async (reply) => {
                      if (await save(r, { reply })) setReplyingId(null);
                    }}
                  />
                ) : (
                  r.reply && (
                    <p className="mt-4 border-l border-accent/40 pl-4 text-stone break-words">
                      <span className="block text-xs tracking-[0.06em] text-accent mb-1">Your reply</span>
                      {r.reply}
                    </p>
                  )
                )}
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}

      {page < totalPages && (
        <button
          onClick={() => fetchPage(page + 1, true)}
          disabled={loading}
          className="mt-6 inline-flex items-center gap-2 border border-accent/50 text-accent px-5 py-2 text-sm tracking-[0.06em] hover:bg-accent hover:text-ink transition-colors duration-200 disabled:opacity-40"
        >
          {loading ? "Loading…" : "Load more"}
        </button>
      )}
    </div>
  );
}
