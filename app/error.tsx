"use client";

import { Button } from "@/app/components/ui/button";
import { site } from "@/lib/site";

export default function Error({ reset }: { error: Error; reset: () => void }) {
  return (
    <main className="mx-auto flex min-h-screen max-w-xl flex-col items-center justify-center gap-6 px-6 text-center">
      <h1 className="font-display text-3xl text-pine-900">Something went wrong on our side</h1>
      <p className="text-pretty text-ink-soft">
        Please try again, or call or email us and we&apos;ll help with your booking.
      </p>
      <Button onClick={() => reset()}>Try again</Button>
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
  );
}
