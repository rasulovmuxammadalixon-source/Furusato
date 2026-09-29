import { Request, Response, NextFunction } from "express";
import { parseLanguage } from "../utils/i18n";

/**
 * Resolves the response language from, in priority order:
 * 1. ?lang= query param
 * 2. Accept-Language header
 * 3. DEFAULT_LANGUAGE env var (falls back inside parseLanguage)
 */
export function languageMiddleware(
  req: Request,
  _res: Response,
  next: NextFunction
): void {
  const fromQuery = req.query.lang;
  const fromHeader = req.headers["accept-language"];

  req.lang = parseLanguage(fromQuery ?? fromHeader);
  next();
}
