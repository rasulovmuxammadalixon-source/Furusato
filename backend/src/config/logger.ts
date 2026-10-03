import pino from "pino";
import { env } from "./env";

// pino-pretty only for local dev. On Vercel (serverless) it crashes the function.
function canUsePretty(): boolean {
  if (env.isProduction || process.env.VERCEL) return false;
  try {
    require.resolve("pino-pretty");
    return true;
  } catch {
    return false;
  }
}

export const logger = pino({
  level: env.isProduction ? "info" : "debug",
  transport: canUsePretty()
    ? { target: "pino-pretty", options: { colorize: true, translateTime: "HH:MM:ss" } }
    : undefined,
  redact: ["req.headers.authorization"],
});