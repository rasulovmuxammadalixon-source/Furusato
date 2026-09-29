import { Language, SUPPORTED_LANGUAGES } from "../types";
import { env } from "../config/env";

export function parseLanguage(input: unknown): Language {
  if (typeof input === "string") {
    const normalized = input.slice(0, 2).toLowerCase();
    if (SUPPORTED_LANGUAGES.includes(normalized as Language)) {
      return normalized as Language;
    }
  }
  return env.defaultLanguage as Language;
}

interface MaybeMongooseDoc {
  toJSON?: () => Record<string, unknown>;
}

function toPlainObject(record: unknown): Record<string, unknown> {
  const maybeDoc = record as MaybeMongooseDoc;
  if (maybeDoc && typeof maybeDoc.toJSON === "function") {
    return maybeDoc.toJSON();
  }
  return record as Record<string, unknown>;
}

/**
 * Picks the localized field from a record that stores translations as
 * `<field>Ru` / `<field>En` / `<field>Ja`, and reshapes it into a single
 * `<field>` key in the given language. Falls back to Russian, then English,
 * then Japanese, then null, so the API never returns an empty string.
 * Accepts either a plain object or a Mongoose document.
 */
export function localize(
  record: unknown,
  fields: string[],
  lang: Language
): Record<string, unknown> {
  const result = toPlainObject(record);

  for (const field of fields) {
    const ru = result[`${field}Ru`];
    const en = result[`${field}En`];
    const ja = result[`${field}Ja`];

    const byLang: Record<Language, unknown> = { ru, en, ja };
    result[field] = byLang[lang] ?? ru ?? en ?? ja ?? null;

    delete result[`${field}Ru`];
    delete result[`${field}En`];
    delete result[`${field}Ja`];
  }

  return result;
}

export function localizeMany(
  records: unknown[],
  fields: string[],
  lang: Language
): Record<string, unknown>[] {
  return records.map((r) => localize(r, fields, lang));
}
