import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Nav } from "../components/nav";
import { Footer } from "../components/footer";
import { getActiveSpaces } from "@/lib/db/queries";
import { fallbackSpaceCards, toSpaceCard, type SpaceCardData } from "@/lib/spaces";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "Stay",
  alternates: { canonical: "/stay" },
};

// Same rule as the home Spaces section: active spaces, static fallback if the
// database is unreachable.
async function loadSpaceCards(): Promise<SpaceCardData[]> {
  try {
    const rows = await getActiveSpaces();
    if (rows.length > 0) return rows.map((row) => toSpaceCard(row));
  } catch (error) {
    console.error("Falling back to static space content:", error);
  }
  return fallbackSpaceCards;
}

const sideLabels = ["Side one", "Side two"];
const cardClass = "flex flex-col overflow-hidden rounded-3xl bg-white shadow-soft";
const linkClass = "text-sm font-semibold text-blue transition-colors hover:text-blue-900";

function CardImage({ space }: { space: SpaceCardData }) {
  return (
    <div className="relative h-64 bg-blue-50 min-[900px]:h-[18.5rem]">
      <Image
        src={space.image}
        alt={space.name}
        fill
        sizes="(max-width: 900px) 100vw, 33vw"
        className="object-cover"
      />
    </div>
  );
}

export default async function StayPage() {
  const spaces = await loadSpaceCards();
  const main = spaces.filter((s) => s.slug.startsWith("farmhouse"));
  const others = spaces.filter((s) => !s.isEstate && !s.slug.startsWith("farmhouse"));
  const estate = spaces.find((s) => s.isEstate);

  return (
    <>
      <Nav />
      <main className="px-6 pb-16 pt-24 min-[900px]:px-8 min-[900px]:pb-24 min-[900px]:pt-32">
        <div className="mx-auto max-w-[1242px]">
          <p className="eyebrow text-blue">Stay & Celebrate</p>
          <h1 className="mt-5 font-display text-3xl font-light leading-snug text-blue-900 text-balance min-[900px]:mt-8 min-[900px]:text-[3.5rem] min-[900px]:leading-tight">
            Three spaces, one storied estate
          </h1>
          <p className="mt-6 max-w-3xl text-pretty text-base leading-relaxed text-blue-900 sm:text-lg">
            Each building carries its own character. Check live availability and request your
            dates online — or take the whole grounds for a wedding, reunion or retreat.
          </p>

          <div className="mt-12 grid gap-6 min-[900px]:grid-cols-3">
            {main.length > 0 ? (
              <article className={cardClass}>
                <CardImage space={main[0]} />
                <div className="flex flex-1 flex-col p-6 min-[900px]:p-7">
                  <h2 className="font-display text-3xl text-blue-900">Main house</h2>
                  <p className="mt-4 text-sm text-stone">
                    {main[0].age} · {main[0].kind}
                  </p>
                  <ul className="mt-5 space-y-3">
                    {main.map((s, i) => (
                      <li key={s.slug}>
                        <Link
                          href={`/spaces/${s.slug}`}
                          className="flex min-h-11 items-center justify-between gap-3 rounded-2xl bg-blue-50 px-5 py-4 text-blue-900 min-[900px]:py-6"
                        >
                          <span className="text-base">{sideLabels[i] ?? s.name}</span>
                          <span className={linkClass}>View & book →</span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              </article>
            ) : null}

            {others.map((s) => (
              <article key={s.slug} className={cardClass}>
                <CardImage space={s} />
                <div className="flex flex-1 flex-col p-6 min-[900px]:p-7">
                  <h2 className="font-display text-3xl text-blue-900">{s.name}</h2>
                  <p className="mt-4 text-sm text-stone">
                    {s.age} · {s.kind}
                  </p>
                  <Link
                    href={`/spaces/${s.slug}`}
                    className={`${linkClass} mt-6 inline-flex min-h-11 items-center`}
                  >
                    View & book →
                  </Link>
                </div>
              </article>
            ))}
          </div>

          {estate ? (
            <section className="mt-6 rounded-3xl bg-blue p-6 text-white min-[900px]:p-12">
              <p className="eyebrow text-green">Exclusive hire</p>
              <h2 className="mt-4 font-display text-3xl font-light">Take the whole estate</h2>
              <p className="mt-5 text-pretty text-base leading-relaxed text-white/95 sm:text-lg">
                {estate.blurb}
              </p>
              {estate.fromLabel ? <p className="mt-5 text-lg">{estate.fromLabel}</p> : null}
              <Link
                href={`/spaces/${estate.slug}`}
                className="mt-8 inline-flex h-12 items-center rounded-full bg-white px-8 text-base font-semibold text-blue transition-colors hover:bg-blue-50 min-[900px]:h-14"
              >
                View & book
              </Link>
            </section>
          ) : null}
        </div>
      </main>
      <Footer />
    </>
  );
}
