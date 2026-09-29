import { Schema, model, Document } from "mongoose";
import { Role } from "../types";
import { applyToJSON } from "./toJSON";

export interface IUser extends Document {
  email: string;
  passwordHash: string;
  name: string;
  role: Role;
  createdAt: Date;
  updatedAt: Date;
}

const userSchema = new Schema<IUser>(
  {
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    name: { type: String, required: true },
    role: { type: String, enum: Object.values(Role), default: Role.ADMIN },
  },
  { timestamps: true }
);

applyToJSON(userSchema, ["passwordHash"]);

export const User = model<IUser>("User", userSchema);
