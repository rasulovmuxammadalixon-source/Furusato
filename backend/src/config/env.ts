import dotenv from "dotenv";

dotenv.config();

function required(name: string): string {
  const value = process.env[name];
  if (!value || value.trim() === "") {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

function optional(name: string, fallback: string): string {
  const value = process.env[name];
  return value && value.trim() !== "" ? value : fallback;
}

const nodeEnv = optional("NODE_ENV", "development");
const defaultLanguage = optional("DEFAULT_LANGUAGE", "ru");
const jwtSecret = required("JWT_SECRET");
const jwtExpiresIn = optional("JWT_EXPIRES_IN", "7d");

// jsonwebtoken understands "60s", "15m", "8h", "7d" ... A common mistake is
// pasting a long secret into this variable, which makes every login fail with
// a confusing 500, so fail fast at startup instead.
if (!/^\d+[smhdwy]$/.test(jwtExpiresIn)) {
  throw new Error(
    'JWT_EXPIRES_IN must look like "15m", "8h" or "7d" (did a secret end up in this variable?)'
  );
}

if (!["ru", "en", "ja"].includes(defaultLanguage)) {
  throw new Error(`DEFAULT_LANGUAGE must be one of ru, en, ja (got "${defaultLanguage}")`);
}

if (nodeEnv === "production" && jwtSecret.length < 32) {
  throw new Error("JWT_SECRET must be at least 32 characters in production");
}

if (nodeEnv === "production" && /^change/i.test(jwtSecret)) {
  throw new Error("JWT_SECRET is still a placeholder - generate one with `openssl rand -hex 32`");
}

// FRONTEND_URL may hold several comma-separated origins, e.g.
// "https://furusato.uz,https://www.furusato.uz". Trailing slashes are dropped
// because browsers send the Origin header without one.
const frontendOrigins = optional("FRONTEND_URL", "http://localhost:3000")
  .split(",")
  .map((o) => o.trim().replace(/\/+$/, ""))
  .filter(Boolean);

export const env = {
  nodeEnv,
  port: parseInt(optional("PORT", "5000"), 10),

  mongodbUri: required("MONGODB_URI"),

  jwtSecret,
  jwtExpiresIn,

  frontendOrigins,

  adminEmail: optional("ADMIN_EMAIL", ""),
  adminPassword: optional("ADMIN_PASSWORD", ""),

  telegramBotToken: optional("TELEGRAM_BOT_TOKEN", ""),
  telegramAdminChatId: optional("TELEGRAM_ADMIN_CHAT_ID", ""),

  cloudinaryCloudName: optional("CLOUDINARY_CLOUD_NAME", ""),
  cloudinaryApiKey: optional("CLOUDINARY_API_KEY", ""),
  cloudinaryApiSecret: optional("CLOUDINARY_API_SECRET", ""),

  defaultLanguage,

  // Number of reverse-proxy hops in front of the app (Vercel/Render/Nginx = 1).
  // Needed so rate limiting sees real client IPs instead of the proxy's.
  trustProxy: parseInt(optional("TRUST_PROXY", "1"), 10),

  // Restaurant's UTC offset in hours (Tashkent = 5, no DST). Used to reject
  // reservations in the past according to the restaurant's local time.
  utcOffsetHours: parseFloat(optional("RESTAURANT_UTC_OFFSET_HOURS", "5")),

  isProduction: nodeEnv === "production",
};
