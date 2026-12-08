"use client";

import { fraunces, inter } from "./fonts/fonts";
import { site } from "@/lib/site";
import "./globals.css";

export default function GlobalError() {
  return (
    <html lang="en" className={`${fraunces.variable} ${inter.variable}`}>
      <body className="antialiased">
        <main className="mx-auto flex min-h-screen max-w-xl flex-col items-center justify-center gap-6 px-6 text-center">
          <h1 className="font-display text-3xl text-pine-900">Something went wrong on our side</h1>
          <p className="text-pretty text-ink-soft">
            Please try again later, or call or email us and we&apos;ll help with your booking.
          </p>
          <p className="text-ink-soft">
            <a href={site.phoneHref} className="underline">
              {site.phone}
            </a>
            <br />
            <a href={`mailto:${site.email}`} className="underline">
              {site.email}
            </a>
          </p>
        </main>
      </body>
    </html>
  );
}
