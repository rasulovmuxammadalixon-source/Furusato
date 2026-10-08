// Admin API layer: JWT login plus CRUD for reservations, reviews, menu and gallery.
// The token lives in sessionStorage (cleared when the tab closes). Any 401
// from the backend clears it and sends the user back to the login page.

import { request, ApiError } from "./http";

const TOKEN_KEY = "furusato_admin_token";

export function getToken() {
  if (typeof window === "undefined") return null;
  try {
    return window.sessionStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

function setToken(token) {
  try {
    window.sessionStorage.setItem(TOKEN_KEY, token);
  } catch {
    // sessionStorage blocked: login still "works" for this call but won't persist.
  }
}

export function logout() {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.removeItem(TOKEN_KEY);
  } catch {
    // ignore
  }
}

function redirectToLogin() {
  if (typeof window !== "undefined" && !window.location.pathname.startsWith("/admin/login")) {
    window.location.replace("/admin/login");
  }
}

export async function login(email, password) {
  const { data } = await request("/auth/login", {
    method: "POST",
    body: { email: email.trim(), password },
  });
  setToken(data.accessToken);
  return data.user;
}

async function adminRequest(path, options = {}) {
  const token = getToken();
  if (!token) {
    redirectToLogin();
    throw new ApiError("Not signed in.", { status: 401, code: "UNAUTHORIZED" });
  }
  try {
    return await request(path, { ...options, token });
  } catch (err) {
    if (err instanceof ApiError && err.status === 401) {
      logout();
      redirectToLogin();
    }
    throw err;
  }
}

// ---- Reservations ---------------------------------------------------------

export const RESERVATION_STATUSES = ["PENDING", "CONFIRMED", "CANCELLED", "COMPLETED"];

function toReservation(raw) {
  return {
    id: raw.id,
    name: raw.name,
    phone: raw.phone,
    date: raw.date,
    time: raw.time,
    guests: raw.guests,
    message: raw.comment || "",
    status: raw.status,
    createdAt: raw.createdAt,
  };
}

/** -> { items, page, totalPages, total } (newest first) */
export async function listReservations({ status, page = 1, limit = 50 } = {}) {
  const params = new URLSearchParams({ page: String(page), limit: String(limit) });
  if (status) params.set("status", status);
  const { data, pagination } = await adminRequest(`/admin/reservations?${params}`);
  return {
    items: data.map(toReservation),
    page: pagination.page,
    totalPages: pagination.totalPages,
    total: pagination.total,
  };
}

export async function updateReservationStatus(id, status) {
  const { data } = await adminRequest(`/admin/reservations/${id}`, {
    method: "PATCH",
    body: { status },
  });
  return toReservation(data);
}

export async function deleteReservation(id) {
  await adminRequest(`/admin/reservations/${id}`, { method: "DELETE" });
}

// ---- Reviews ----------------------------------------------------------------

export const REVIEW_STATUSES = ["PENDING", "APPROVED", "HIDDEN"];

function toAdminReview(raw) {
  return {
    id: raw.id,
    name: raw.name,
    rating: raw.rating,
    comment: raw.comment,
    reply: raw.reply || "",
    status: raw.status,
    createdAt: raw.createdAt,
  };
}

/** -> { items, page, totalPages, total, counts: { PENDING, APPROVED, HIDDEN }, average } (newest first) */
export async function listReviews({ status, rating, page = 1, limit = 20 } = {}) {
  const params = new URLSearchParams({ page: String(page), limit: String(limit) });
  if (status) params.set("status", status);
  if (rating) params.set("rating", String(rating));
  const { data, pagination, summary } = await adminRequest(`/admin/reviews?${params}`);
  return {
    items: data.map(toAdminReview),
    page: pagination.page,
    totalPages: pagination.totalPages,
    total: pagination.total,
    counts: summary?.counts || {},
    average: summary?.average || 0,
  };
}

/** patch: { status?, reply? } - an empty reply removes the owner's answer. */
export async function updateReview(id, patch) {
  const { data } = await adminRequest(`/admin/reviews/${id}`, { method: "PATCH", body: patch });
  return toAdminReview(data);
}

export async function deleteReview(id) {
  await adminRequest(`/admin/reviews/${id}`, { method: "DELETE" });
}

// ---- Menu -------------------------------------------------------------------
// The admin works with the raw, fully translated records (nameRu/nameEn/nameJa).

/** -> [{ id, slug, nameEn, items: [rawItem, ...] }] in display order */
export async function listMenu() {
  const [{ data: categories }, { data: items }] = await Promise.all([
    adminRequest("/admin/menu/categories"),
    adminRequest("/admin/menu"),
  ]);
  return categories.map((c) => ({
    ...c,
    items: items.filter((i) => i.categoryId === c.id),
  }));
}

export async function createMenuItem(input) {
  const { data } = await adminRequest("/admin/menu", { method: "POST", body: input });
  return data;
}

export async function updateMenuItem(id, patch) {
  const { data } = await adminRequest(`/admin/menu/${id}`, { method: "PATCH", body: patch });
  return data;
}

export async function deleteMenuItem(id) {
  await adminRequest(`/admin/menu/${id}`, { method: "DELETE" });
}

// ---- Gallery ----------------------------------------------------------------

export async function listGallery() {
  const { data } = await adminRequest("/admin/gallery");
  return data;
}

export async function createGalleryItem(input) {
  const { data } = await adminRequest("/admin/gallery", { method: "POST", body: input });
  return data;
}

export async function updateGalleryItem(id, patch) {
  const { data } = await adminRequest(`/admin/gallery/${id}`, { method: "PATCH", body: patch });
  return data;
}

export async function deleteGalleryItem(id) {
  await adminRequest(`/admin/gallery/${id}`, { method: "DELETE" });
}

// ---- Images -----------------------------------------------------------------

/** Uploads an image Blob/File to Cloudinary via the backend -> public URL. */
export async function uploadImage(file) {
  const formData = new FormData();
  formData.append("image", file, file.name || "photo.jpg");
  const { data } = await adminRequest("/admin/upload", { method: "POST", formData });
  return data.url;
}
