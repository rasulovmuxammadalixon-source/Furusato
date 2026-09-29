import express, { Application } from "express";
import cors from "cors";
import helmet from "helmet";
import pinoHttp from "pino-http";
import { env } from "./config/env";
import { logger } from "./config/logger";
import routes from "./routes";
import { languageMiddleware } from "./middleware/language.middleware";
import { globalRateLimiter } from "./middleware/rate-limit.middleware";
import { notFoundHandler, errorHandler } from "./middleware/error.middleware";

export function createApp(): Application {
  const app = express();

  if (env.trustProxy > 0) {
    app.set("trust proxy", env.trustProxy);
  }

  app.use(helmet());

  app.use(
    cors({
      origin(origin, callback) {
        // No Origin header = not a browser (curl, uptime checks, server-to-server).
        if (!origin || env.frontendOrigins.includes(origin)) {
          callback(null, true);
          return;
        }
        callback(null, false);
      },
      credentials: true,
    })
  );

  app.use(express.json({ limit: "1mb" }));
  app.use(express.urlencoded({ extended: true }));

  app.use(
    pinoHttp({
      logger,
      redact: ["req.headers.authorization"],
      autoLogging: {
        ignore: (req) => req.url === "/api/health",
      },
    })
  );

  app.use(globalRateLimiter);
  app.use(languageMiddleware);

  app.use("/api", routes);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
