import express from "express";
import { createApp } from "./app";
import { env } from "./config/env";
import { logger } from "./config/logger";
import { connectDatabase, disconnectDatabase } from "./config/database";

const app = createApp();

async function main(): Promise<void> {
  await connectDatabase();

  const server = app.listen(env.port, () => {
    logger.info(`FURUSATO API listening on port ${env.port} (${env.nodeEnv})`);
  });

  const shutdown = async (signal: string): Promise<void> => {
    logger.info(`${signal} received, shutting down gracefully`);
    server.close(async () => {
      await disconnectDatabase();
      process.exit(0);
    });
  };

  process.on("SIGINT", () => void shutdown("SIGINT"));
  process.on("SIGTERM", () => void shutdown("SIGTERM"));
}

let handler: express.Application = app;

if (process.env.VERCEL) {
  // Serverless: no app.listen(); connect to MongoDB before any route runs.
  handler = express();
  handler.use(async (_req, res, next) => {
    try {
      await connectDatabase();
      next();
    } catch (err) {
      logger.error(err, "MongoDB connection failed");
      res.status(500).json({ success: false, message: "Database connection failed" });
    }
  });
  handler.use(app);
} else {
  main().catch((err) => {
    logger.error(err, "Failed to start server");
    process.exit(1);
  });
}

export default handler;