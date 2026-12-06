import type { Metadata } from "next";
import { Nav } from "../components/nav";
import { Footer } from "../components/footer";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Terms",
  description: `Terms for booking a stay or event at ${site.name}.`,
  alternates: { canonical: "/terms" },
};

const LAST_UPDATED = "December 6, 2026";

export default function TermsPage() {
  return (
    <>
      <Nav />
      <main className="mx-auto max-w-3xl px-5 pb-24 pt-32 sm:px-8">
        <h1 className="font-display text-4xl text-pine-900">Terms</h1>
        <p className="mt-2 text-sm text-stone">Last updated: {LAST_UPDATED}</p>

        <div className="mt-10 space-y-8 leading-relaxed">
          <section>
            <h2 className="font-display text-2xl">Who we are</h2>
            <p className="mt-2">
              This site is run by {site.legalName}. In these terms, “we” means that business.
            </p>
          </section>
          <section>
            <h2 className="font-display text-2xl">Requests and bookings</h2>
            <p className="mt-2">
              Sending a request through this site is not a booking. A request becomes a booking
              only when the owner approves it.
            </p>
          </section>
          <section>
            <h2 className="font-display text-2xl">Payment</h2>
            <p className="mt-2">
              The guest pays the deposit and the balance off the site, as the owner states. This
              site charges nothing online.
            </p>
          </section>
          <section>
            <h2 className="font-display text-2xl">House rules, guests and times</h2>
            <p className="mt-2">
              The house rules, the guest cap and the check-in and check-out times are on each
              space&apos;s page. By booking, the guest agrees to follow them.
            </p>
          </section>
          <section>
            <h2 className="font-display text-2xl">Cancellation</h2>
            <p className="mt-2">
              The cancellation policy is the one shown on the space pages and on the booking status
              page.
            </p>
          </section>
          <section>
            <h2 className="font-display text-2xl">Governing law</h2>
            <p className="mt-2">New York State law applies to these terms and to any booking.</p>
          </section>
        </div>
      </main>
      <Footer />
    </>
  );
}
