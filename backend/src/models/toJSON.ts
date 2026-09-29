import { Schema } from "mongoose";

/**
 * Shared toJSON transform: renames _id -> id (as a string) and strips
 * internal Mongoose fields, so the API always returns a consistent shape
 * regardless of the underlying document.
 */
export function applyToJSON(schema: Schema, hide: string[] = []): void {
  schema.set("toJSON", {
    virtuals: true,
    versionKey: false,
    transform: (_doc, ret: Record<string, unknown>) => {
      ret.id = String(ret._id);
      delete ret._id;
      for (const field of hide) delete ret[field];
      return ret;
    },
  });
}
