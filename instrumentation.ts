import * as Sentry from "@sentry/nextjs";

const targetEnv = process.env.VERCEL_TARGET_ENV;

export function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs" && process.env.NEXT_RUNTIME !== "edge") {
    return;
  }
  Sentry.init({
    dsn: process.env.SENTRY_DSN,
    enabled: targetEnv === "production" || targetEnv === "uat",
    environment: targetEnv,
    sendDefaultPii: false,
    beforeSend(event) {
      if (event.request) {
        delete event.request.data;
        delete event.request.cookies;
      }
      return event;
    },
  });
}

export const onRequestError = Sentry.captureRequestError;
