import type { Metadata } from "next";
import { Nav } from "../components/nav";
import { Footer } from "../components/footer";
import { nearby } from "@/lib/site";

export const metadata: Metadata = {
  title: "Around us",
  alternates: { canonical: "/around-us" },
};

export default function AroundUsPage() {
  return (
    <>
      <Nav />
      <main className="px-6 pb-24 pt-24 min-[900px]:px-8 min-[900px]:pt-32">
        <div className="mx-auto max-w-[1242px]">
          <p className="eyebrow text-blue">Location</p>
          <h1 className="mt-5 font-display text-3xl font-light text-blue-900 min-[900px]:text-[3.5rem]">
            Around us
          </h1>
          <ul className="mt-10 grid gap-6 sm:grid-cols-2">
            {nearby.map((n) => (
              <li key={n.name} className="rounded-3xl bg-white p-6 shadow-soft">
                <h2 className="font-display text-2xl text-blue-900">{n.name}</h2>
                <p className="mt-3 text-sm text-stone">{n.note}</p>
              </li>
            ))}
          </ul>
        </div>
      </main>
      <Footer />
    </>
  );
}
