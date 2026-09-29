// Public API layer. Components never call fetch() directly - they call the
// functions below, which talk to the backend (see lib/http.js) and reshape its
// responses into what the UI components expect.

import { request } from "./http";
import { defaultLocale } from "./i18n/translations";

export { ApiError } from "./http";

// 185000 -> "185 000" (UZS prices are shown with a space as thousands separator)
export function formatPrice(value) {
  const n = Math.round(Number(value) || 0);
  return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, " ");
}

function toMenuItem(raw) {
  return {
    id: raw.id,
    name: raw.name,
    description: raw.description || "",
    price: formatPrice(raw.price),
    image: raw.image || undefined,
    rating: raw.rating > 0 ? raw.rating : undefined,
  };
}

/**
 * Menu grouped by category, plus the dishes flagged as "signature".
 * -> { categories: [{ id, label, items: [...] }], signature: [...] }
 * The backend returns a flat list already ordered by category then dish order,
 * so grouping in order of appearance preserves the admin-defined ordering.
 */
export async function getMenu(locale = defaultLocale) {
  const { data } = await request(`/menu?lang=${encodeURIComponent(locale)}`);

  const byCategory = new Map();
  const signature = [];

  for (const raw of data) {
    const slug = raw.category?.slug;
    if (!slug) continue;
    if (!byCategory.has(slug)) {
      byCategory.set(slug, { id: slug, label: raw.category.name, items: [] });
    }
    const item = toMenuItem(raw);
    byCategory.get(slug).items.push(item);
    if (raw.isSignature) signature.push({ ...item, alt: item.name });
  }

  return { categories: [...byCategory.values()], signature };
}

/** -> [{ id, src, alt, size }] */
export async function getGallery(locale = defaultLocale) {
  const { data } = await request(`/gallery?lang=${encodeURIComponent(locale)}`);
  return data.map((g) => ({ id: g.id, src: g.image, alt: g.title || "FURUSATO", size: g.size }));
}

export async function getRestaurant(locale = defaultLocale) {
  const { data } = await request(`/restaurant?lang=${encodeURIComponent(locale)}`);
  return data;
}

/**
 * Creates a reservation. The backend validates it, stores it and sends the
 * Telegram notification - the browser never sees any bot credentials.
 * Rejects with ApiError; branch on error.code (PAST_RESERVATION,
 * TOO_FAR_AHEAD, RATE_LIMITED, NETWORK_ERROR, VALIDATION_ERROR, ...).
 */
export async function createReservation({ name, phone, date, time, guests, message }) {
  const comment = message?.trim();
  const { data } = await request("/reservations", {
    method: "POST",
    body: {
      name: name.trim(),
      phone,
      date,
      time,
      guests,
      ...(comment ? { comment } : {}),
    },
  });
  return { ok: true, id: data.id };
}
