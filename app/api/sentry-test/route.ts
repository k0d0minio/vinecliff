export const dynamic = "force-dynamic";

export function GET() {
  if (process.env.VERCEL_TARGET_ENV !== "uat") {
    return new Response("Not found", { status: 404 });
  }
  throw new Error("Sentry test error (UAT)");
}
