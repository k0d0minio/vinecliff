import type { Metadata } from "next";
import Link from "next/link";
import { Nav } from "../components/nav";
import { Footer } from "../components/footer";
import { spaces } from "@/lib/site";

export const metadata: Metadata = {
  title: "Events",
  alternates: { canonical: "/events" },
};

const barn = spaces.find((s) => s.id === "barn")!;

export default function EventsPage() {
  return (
    <>
      <Nav />
      <main className="px-6 pb-24 pt-24 min-[900px]:px-8 min-[900px]:pt-32">
        <div className="mx-auto max-w-[1242px]">
          <p className="eyebrow text-blue">{barn.kind}</p>
          <h1 className="mt-5 font-display text-3xl font-light text-blue-900 min-[900px]:text-[3.5rem]">
            Events
          </h1>
          <p className="mt-6 max-w-2xl text-pretty text-base leading-relaxed text-blue-900 sm:text-lg">
            {barn.blurb}
          </p>
          <Link
            href="/spaces/barn"
            className="mt-8 inline-flex h-12 items-center rounded-full bg-blue px-8 text-base font-semibold text-white transition-colors hover:bg-blue-900"
          >
            View & book
          </Link>
        </div>
      </main>
      <Footer />
    </>
  );
}
