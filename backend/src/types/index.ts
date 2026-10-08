export type Language = "ru" | "en" | "ja";

export const SUPPORTED_LANGUAGES: Language[] = ["ru", "en", "ja"];

export const Role = {
  ADMIN: "ADMIN",
  MANAGER: "MANAGER",
} as const;
export type Role = (typeof Role)[keyof typeof Role];

export const GALLERY_SIZES = ["large", "small", "vertical", "wide"] as const;
export type GallerySize = (typeof GALLERY_SIZES)[number];

export const ReservationStatus = {
  PENDING: "PENDING",
  CONFIRMED: "CONFIRMED",
  CANCELLED: "CANCELLED",
  COMPLETED: "COMPLETED",
} as const;
export type ReservationStatus = (typeof ReservationStatus)[keyof typeof ReservationStatus];

export const ReviewStatus = {
  PENDING: "PENDING",
  APPROVED: "APPROVED",
  HIDDEN: "HIDDEN",
} as const;
export type ReviewStatus = (typeof ReviewStatus)[keyof typeof ReviewStatus];

export interface AuthUser {
  id: string;
  email: string;
  role: Role;
}

// Augment Express's Request type with the fields our middleware attaches.
declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      user?: AuthUser;
      lang: Language;
    }
  }
}

export {};
