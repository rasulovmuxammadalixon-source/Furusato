import { Star } from "lucide-react";

/**
 * Read-only star rating. Supports fractional values (e.g. 4.6) by clipping a
 * filled row over an empty one.
 */
export default function Stars({ value = 0, size = 16, className = "" }) {
  const pct = Math.max(0, Math.min(5, value)) * 20;
  const row = (filled) => (
    <span className="flex gap-0.5">
      {[0, 1, 2, 3, 4].map((i) => (
        <Star
          key={i}
          size={size}
          strokeWidth={1.5}
          className={filled ? "text-accent fill-accent" : "text-white/20"}
        />
      ))}
    </span>
  );

  return (
    <span
      role="img"
      aria-label={`${Number(value).toFixed(1)} / 5`}
      className={`relative inline-flex ${className}`}
    >
      {row(false)}
      <span className="absolute inset-0 overflow-hidden" style={{ width: `${pct}%` }}>
        <span className="flex w-max">{row(true)}</span>
      </span>
    </span>
  );
}
