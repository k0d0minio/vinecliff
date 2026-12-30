import type { Metadata } from "next";
import { Nav } from "../components/nav";
import { Footer } from "../components/footer";
import { listPartners, listRegionalEvents } from "@/lib/db/queries";
import { todayAtEstate } from "@/lib/booking/dates";
import { dateBlock, eventDates, isUpcoming } from "@/lib/regional";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Around us",
  alternates: { canonical: "/around-us" },
};

const linkClass = "text-base min-[800px]:text-lg font-bold text-blue hover:text-blue-900";
const wrap = { overflowWrap: "anywhere" } as const;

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

          <h2 className="mt-12 font-display text-2xl text-blue-900 min-[800px]:text-[2rem]">Coming up</h2>
          {upcoming.length === 0 ? (
            <p className="mt-4 text-sm text-stone">No upcoming events right now.</p>
          ) : (
            <ul className="mt-6">
              {upcoming.map((e) => {
                const block = dateBlock(e.startDate);
                const details = [eventDates(e.startDate, e.endDate), e.place].filter(Boolean).join(" · ");
                return (
                  <li
                    key={e.id}
                    className="flex flex-wrap items-center gap-x-5 gap-y-3 rounded-2xl border-t border-blue-50 px-3 py-4 first:border-t-0 min-[800px]:flex-nowrap min-[800px]:px-4"
                  >
                    <div className="flex min-w-0 flex-1 basis-full items-start gap-5 min-[800px]:basis-0 min-[800px]:items-center">
                      <div className="flex h-16 w-[4.5rem] shrink-0 flex-col items-center justify-center gap-1 rounded-2xl bg-blue-50 min-[800px]:h-[4.5rem] min-[800px]:w-[6.25rem]">
                        <span className="eyebrow leading-none text-blue-900">
                          {block.month}
                        </span>
                        <span className="font-display text-3xl leading-none text-blue-900">{block.day}</span>
                      </div>
                      <div className="min-w-0">
                        <h3 className="font-display text-xl text-blue-900 min-[800px]:text-[1.375rem]" style={wrap}>
                          {e.title}
                        </h3>
                        <p className="mt-1 text-base text-stone min-[800px]:text-lg" style={wrap}>
                          {details}
                        </p>
                      </div>
                    </div>
                    {e.link ? (
                      <a
                        href={e.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={linkClass}
                      >
                        Details ↗
                      </a>
                    ) : null}
                  </li>
                );
              })}
            </ul>
          )}

          <h2 className="mt-16 font-display text-2xl text-blue-900 min-[800px]:text-[2rem]">Our partners</h2>
          {partners.length === 0 ? (
            <p className="mt-4 text-sm text-stone">No partners to show yet.</p>
          ) : (
            <ul className="mt-6 grid items-start gap-6 min-[800px]:grid-cols-3">
              {partners.map((p) => (
                <li key={p.id} className="min-w-0 overflow-hidden rounded-3xl border border-blue-900/8 bg-white shadow-soft">
                  {p.picture ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={p.picture} alt="" className="aspect-[3/2] w-full object-cover" />
                  ) : null}
                  <div className="p-6">
                    <h3 className="font-display text-2xl text-blue-900" style={wrap}>
                      {p.name}
                    </h3>
                    {p.line ? (
                      <p className="mt-3 text-base text-stone min-[800px]:text-lg" style={wrap}>
                        {p.line}
                      </p>
                    ) : null}
                    <a
                      href={p.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`${linkClass} mt-3 inline-block`}
                    >
                      Visit ↗
                    </a>
                  </div>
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
