import mongoose from "mongoose";
import { env } from "./env";

mongoose.set("strictQuery", true);

// Cached so serverless invocations reuse one connection.
let connecting: Promise<typeof mongoose> | null = null;

export async function connectDatabase(): Promise<void> {
  if (mongoose.connection.readyState === 1) return;
  if (!connecting) {
    connecting = mongoose.connect(env.mongodbUri).catch((err) => {
      connecting = null;
      throw err;
    });
  }
  await connecting;
}

export async function disconnectDatabase(): Promise<void> {
  connecting = null;
  await mongoose.disconnect();
}