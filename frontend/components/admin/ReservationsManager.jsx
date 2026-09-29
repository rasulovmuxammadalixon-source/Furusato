"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Trash2, Phone, Users, MessageSquare, Clock } from "lucide-react";
import {
  listReservations,
  updateReservationStatus,
  deleteReservation,
  RESERVATION_STATUSES,
} from "@/lib/adminApi";

// NOTE: this list intentionally renders each reservation as a <motion.div>
// row rather than a <table>+<motion.tr>. Animating native table rows with
// framer-motion is fragile — the browser's table layout algorithm and
// framer-motion's exit-animation bookkeeping can disagree about the DOM
// once rows are added/removed/reordered, which throws a NotFoundError on
// insertBefore. A div-based grid avoids that entirely and is also easier
// to make responsive on small screens.

const statusStyles = {
  PENDING: "text-stone border-white/20",
  CONFIRMED: "text-accent border-accent/40",
  CANCELLED: "text-stone/50 border-white/10 line-through",
  COMPLETED: "text-bone/80 border-white/20",
};

const statusLabel = (s) => s.charAt(0) + s.slice(1).toLowerCase();

function formatDate(dateStr) {
  if (!dateStr) return "—";
  try {
    return new Intl.DateTimeFormat("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      timeZone: "UTC", // the backend stores the booking day as UTC midnight
    }).format(new Date(dateStr));
  } catch {
    return dateStr;
  }
}

function formatSubmitted(iso) {
  if (!iso) return "—";
  try {
    return new Intl.DateTimeFormat("en-GB", {
      day: "2-digit",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export default function ReservationsManager() {
  const [reservations, setReservations] = useState([]);
  const [filter, setFilter] = useState(""); // "" = all statuses
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState(null);
  const latestRequest = useRef(0);

  const fetchPage = useCallback(
    async (pageToLoad, append) => {
      const requestId = ++latestRequest.current;
      setLoading(true);
      setError("");
      try {
        const result = await listReservations({ status: filter || undefined, page: pageToLoad });
        if (requestId !== latestRequest.current) return; // a newer filter/page superseded this one
        setReservations((prev) => (append ? [...prev, ...result.items] : result.items));
        setPage(result.page);
        setTotalPages(result.totalPages);
        setTotal(result.total);
        setLoaded(true);
      } catch (err) {
        if (requestId !== latestRequest.current) return;
        setError(err?.message || "Couldn't load reservations.");
      } finally {
        if (requestId === latestRequest.current) setLoading(false);
      }
    },
    [filter]
  );

  useEffect(() => {
    fetchPage(1, false);
  }, [fetchPage]);

  const changeStatus = async (r, status) => {
    if (status === r.status) return;
    setBusyId(r.id);
    setError("");
    try {
      const saved = await updateReservationStatus(r.id, status);
      setReservations((list) =>
        // Under a status filter the row no longer matches once its status changes.
        filter && saved.status !== filter
          ? list.filter((x) => x.id !== r.id)
          : list.map((x) => (x.id === r.id ? saved : x))
      );
      if (filter && saved.status !== filter) setTotal((t) => Math.max(0, t - 1));
    } catch (err) {
      setError(err?.message || "Couldn't update the reservation.");
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (r) => {
    if (!window.confirm(`Delete the reservation for ${r.name}? This can't be undone.`)) return;
    setBusyId(r.id);
    setError("");
    try {
      await deleteReservation(r.id);
      setReservations((list) => list.filter((x) => x.id !== r.id));
      setTotal((t) => Math.max(0, t - 1));
    } catch (err) {
      setError(err?.message || "Couldn't delete the reservation.");
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4 mb-10">
        <div>
          <p className="text-stone text-sm tracking-[0.06em] mb-2">Admin</p>
          <h1 className="font-display font-light text-3xl md:text-4xl text-bone">
            Reservations
          </h1>
        </div>
        <p className="text-sm text-stone">{total} total</p>
      </div>

      <div className="flex flex-wrap gap-x-6 gap-y-3 mb-8 border-b border-white/10 pb-6">
        {["", ...RESERVATION_STATUSES].map((status) => (
          <button
            key={status || "all"}
            onClick={() => setFilter(status)}
            className={`text-sm tracking-[0.06em] pb-1 transition-colors duration-200 ${
              filter === status
                ? "text-accent border-b border-accent"
                : "text-stone hover:text-bone"
            }`}
          >
            {status ? statusLabel(status) : "All"}
          </button>
        ))}
      </div>

      {error && <p className="mb-6 text-sm text-accent">{error}</p>}

      {!loaded && loading && <p className="text-stone text-sm">Loading…</p>}

      {loaded && reservations.length === 0 && (
        <p className="text-stone text-sm border border-white/10 px-6 py-10 text-center">
          {filter
            ? "No reservations with this status."
            : "No reservations yet. Submissions from the public reservation form will appear here."}
        </p>
      )}

      {reservations.length > 0 && (
        <div className="border border-white/10 divide-y divide-white/5">
          {/* Column headers (desktop only) */}
          <div className="hidden md:grid grid-cols-[1.6fr_1.3fr_0.8fr_1.6fr_0.9fr_auto] gap-4 px-5 py-3 text-xs tracking-[0.06em] uppercase text-stone/60">
            <span>Guest</span>
            <span>Date &amp; time</span>
            <span>Guests</span>
            <span>Message</span>
            <span>Status</span>
            <span />
          </div>

          <AnimatePresence initial={false}>
            {reservations.map((r) => (
              <motion.div
                key={r.id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.25 }}
                title={`Submitted ${formatSubmitted(r.createdAt)}`}
                className="grid grid-cols-1 md:grid-cols-[1.6fr_1.3fr_0.8fr_1.6fr_0.9fr_auto] gap-2 md:gap-4 px-5 py-4 text-sm"
              >
                <div className="text-bone">
                  {r.name}
                  <div className="flex items-center gap-1.5 text-stone/70 mt-0.5">
                    <Phone size={12} />
                    {r.phone}
                  </div>
                  <div className="flex items-center gap-1.5 text-stone/40 text-xs mt-0.5 md:hidden">
                    <Clock size={11} />
                    Submitted {formatSubmitted(r.createdAt)}
                  </div>
                </div>

                <div className="text-stone">
                  {formatDate(r.date)} · {r.time}
                </div>

                <div className="flex items-center gap-1.5 text-stone md:block">
                  <Users size={13} className="md:hidden" />
                  {r.guests}
                </div>

                <div className="flex items-start gap-1.5 text-stone/80">
                  <MessageSquare size={13} className="mt-0.5 shrink-0 md:hidden" />
                  <span className="break-words">{r.message || "—"}</span>
                </div>

                <div>
                  <select
                    value={r.status}
                    disabled={busyId === r.id}
                    onChange={(e) => changeStatus(r, e.target.value)}
                    aria-label="Reservation status"
                    className={`text-xs tracking-[0.06em] uppercase bg-transparent border px-2 py-1.5 outline-none cursor-pointer transition-colors duration-200 disabled:opacity-50 [color-scheme:dark] ${statusStyles[r.status] || ""}`}
                  >
                    {RESERVATION_STATUSES.map((status) => (
                      <option key={status} value={status} className="bg-ink text-bone normal-case">
                        {statusLabel(status)}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex md:justify-end">
                  <button
                    onClick={() => handleDelete(r)}
                    disabled={busyId === r.id}
                    aria-label="Delete reservation"
                    className="text-stone hover:text-accent transition-colors duration-200 disabled:opacity-40"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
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
