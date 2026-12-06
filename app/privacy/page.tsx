import type { Metadata } from "next";
import { Nav } from "../components/nav";
import { Footer } from "../components/footer";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Privacy",
  description: `How ${site.name} handles guest information.`,
  alternates: { canonical: "/privacy" },
};

const LAST_UPDATED = "December 6, 2026";

export default function PrivacyPage() {
  return (
    <>
      <Nav />
      <main className="bg-cream">
        <section className="bg-pine-900 px-5 pb-16 pt-32 text-center sm:pb-20 sm:pt-40">
          <h1 className="font-display text-4xl font-light text-cream sm:text-5xl">Privacy</h1>
          <p className="mt-4 text-sm text-cream/70">Last updated: {LAST_UPDATED}</p>
        </section>

        <div className="mx-auto max-w-3xl space-y-8 px-5 py-16 leading-relaxed sm:px-8">
          <section>
            <h2 className="font-display text-2xl">What we collect</h2>
            <p className="mt-2">
              Your name, email, phone number, stay or event dates, party size and the messages you
              send us.
            </p>
          </section>
          <section>
            <h2 className="font-display text-2xl">Why we collect it</h2>
            <p className="mt-2">
              To answer your enquiries and to handle booking requests and bookings.
            </p>
          </section>
          <section>
            <h2 className="font-display text-2xl">Who processes it</h2>
            <ul className="mt-2 list-disc space-y-1 pl-6">
              <li>Vercel: hosting and cookieless page analytics</li>
              <li>Neon: database</li>
              <li>Resend: email</li>
              <li>Sentry: error tracking</li>
            </ul>
          </section>
          <section>
            <h2 className="font-display text-2xl">How long we keep it</h2>
            <p className="mt-2">
              We keep enquiries and booking records for up to seven years, then delete them.
            </p>
          </section>
          <section>
            <h2 className="font-display text-2xl">Seeing or deleting your data</h2>
            <p className="mt-2">
              To see your data or ask us to delete it, write to{" "}
              <a href={`mailto:${site.email}`} className="underline underline-offset-2">
                {site.email}
              </a>
              .
            </p>
          </section>
          <section>
            <h2 className="font-display text-2xl">Cookies</h2>
            <p className="mt-2">
              The only cookie is the admin session cookie, which only admins get. Guests get no
              cookie, and there is no tracking cookie.
            </p>
          </section>
        </div>
      </main>
      <Footer />
    </>
  );
}
