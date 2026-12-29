import type { Metadata } from "next";
import { Nav } from "../components/nav";
import { Footer } from "../components/footer";
import { listPartners, listRegionalEvents } from "@/lib/db/queries";
import { formatDate, todayAtEstate } from "@/lib/booking/dates";
import { isUpcoming } from "@/lib/regional";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Around us",
  alternates: { canonical: "/around-us" },
};

const linkClass = "mt-3 inline-block text-sm font-medium text-blue hover:text-blue-900";

export default async function AroundUsPage() {
  const [partners, events] = await Promise.all([listPartners(), listRegionalEvents()]);
  const today = todayAtEstate();
  const upcoming = events.filter((e) => isUpcoming(e, today));

  return (
    <>
      <Nav />
      <main className="px-6 pb-24 pt-24 min-[900px]:px-8 min-[900px]:pt-32">
        <div className="mx-auto max-w-[1242px]">
          <p className="eyebrow text-blue">Location</p>
          <h1 className="mt-5 font-display text-3xl font-light text-blue-900 min-[900px]:text-[3.5rem]">
            Around us
          </h1>

          <h2 className="mt-12 font-display text-2xl text-blue-900">Partners</h2>
          {partners.length === 0 ? (
            <p className="mt-4 text-sm text-stone">No partners to show yet.</p>
          ) : (
            <ul className="mt-6 grid gap-6 sm:grid-cols-2">
              {partners.map((p) => (
                <li key={p.id} className="overflow-hidden rounded-3xl bg-white shadow-soft">
                  {p.picture ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={p.picture} alt="" className="h-48 w-full object-cover" />
                  ) : null}
                  <div className="p-6">
                    <h3 className="font-display text-2xl text-blue-900">{p.name}</h3>
                    {p.line ? <p className="mt-3 text-sm text-stone">{p.line}</p> : null}
                    <a href={p.link} target="_blank" rel="noopener noreferrer" className={linkClass}>
                      Visit {p.name}
                    </a>
                  </div>
                </li>
              ))}
            </ul>
          )}

          <h2 className="mt-16 font-display text-2xl text-blue-900">Regional events</h2>
          {upcoming.length === 0 ? (
            <p className="mt-4 text-sm text-stone">No upcoming events right now.</p>
          ) : (
            <ul className="mt-6 grid gap-6 sm:grid-cols-2">
              {upcoming.map((e) => (
                <li key={e.id} className="rounded-3xl bg-white p-6 shadow-soft">
                  <h3 className="font-display text-2xl text-blue-900">{e.title}</h3>
                  <p className="mt-3 text-sm text-stone">
                    {formatDate(e.startDate)}
                    {e.endDate && e.endDate !== e.startDate ? ` – ${formatDate(e.endDate)}` : ""}
                  </p>
                  {e.place ? <p className="mt-1 text-sm text-stone">{e.place}</p> : null}
                  {e.link ? (
                    <a href={e.link} target="_blank" rel="noopener noreferrer" className={linkClass}>
                      More about {e.title}
                    </a>
                  ) : null}
                </li>
              ))}
            </ul>
          )}
        </div>
      </main>
      <Footer />
    </>
  );
}
