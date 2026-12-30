import type { Metadata } from "next";
import Link from "next/link";
import { Nav } from "@/app/components/nav";
import { Footer } from "@/app/components/footer";
import { sources } from "@/lib/history";
import { Cite } from "../cite";

export const metadata: Metadata = {
  title: "Heritage: the marker, talks and visits",
  description:
    "Come and hear the story of Vine Cliff where it happened: talks from the Vine Cliff History Project, public visits and the historical marker.",
  alternates: { canonical: "/history/heritage" },
};

const DRAFT = "Draft placeholder: Jamie writes this text; not approved";

const steps = [
  {
    title: "Talks",
    text: "A member of the Vine Cliff History Project speaks to your school, society or group, here or with you. About an hour.",
  },
  {
    title: "Public visits",
    text: "Walk the house and the oldest rows on set days, in small groups.",
  },
  {
    title: "Tell us your date and group size",
    text: "We answer every request by email.",
  },
];

const markerSourceIds = [1, 2, 3];
const markerSources = sources.filter((s) => markerSourceIds.includes(s.id));

const requestHref = "/enquire?about=heritage";

const buttonClass =
  "inline-flex h-12 items-center justify-center rounded-full bg-blue px-8 text-base font-semibold text-white transition-colors hover:bg-blue-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue focus-visible:ring-offset-2";

function Draft() {
  return (
    <p>
      <span className="inline-block rounded-2xl border-l-[3px] border-green bg-blue-50 px-3 py-1 text-sm text-stone">
        {DRAFT}
      </span>
    </p>
  );
}

export default function HeritagePage() {
  return (
    <>
      <Nav />
      <main>
        <div className="mx-auto w-full max-w-6xl px-5 pt-16 min-[900px]:pt-[4.5rem] sm:px-8">
          <p className="py-4 text-sm text-stone">
            <Link href="/history" className="text-blue underline">
              History
            </Link>{" "}
            / Heritage
          </p>
        </div>

        <section className="py-12">
          <div className="mx-auto grid w-full max-w-6xl items-start gap-6 px-5 sm:px-8 md:grid-cols-[3fr_2fr]">
            <div className="max-w-2xl space-y-4">
              <p className="eyebrow text-blue">Heritage · The marker, talks and visits</p>
              <h1 className="font-display text-4xl leading-[1.1] text-blue-900 text-balance md:text-5xl">
                Come and hear the story where it happened
              </h1>
              <Draft />
              <ol className="list-none space-y-5 p-0 pt-2">
                {steps.map((step, i) => (
                  <li key={step.title} className="relative pl-10">
                    <span
                      aria-hidden="true"
                      className="absolute left-0 top-0 flex size-7 items-center justify-center rounded-full bg-green text-sm font-semibold text-blue-900"
                    >
                      {i + 1}
                    </span>
                    <strong className="font-semibold">{step.title}</strong>
                    <br />
                    {step.text}
                  </li>
                ))}
              </ol>
              <p>
                <Link href={requestHref} className={`${buttonClass} w-full md:w-auto`}>
                  Request a talk or visit
                </Link>
              </p>
            </div>

            <aside className="rounded-3xl border-4 border-green bg-blue p-8 text-white">
              <p className="eyebrow text-green">The historical marker</p>
              <h2 className="mt-3 font-display text-3xl leading-tight text-white">Salem-on-Erie</h2>
              <p className="mt-4">
                Short marker text placeholder: the Brotherhood of the New Life farmed here from
                1867.
              </p>
              <a href="#marker" className="mt-4 inline-block text-green underline">
                Read the full marker text
              </a>
            </aside>
          </div>
        </section>

        <section id="marker" className="scroll-mt-20 bg-blue-50 py-12">
          <div className="mx-auto w-full max-w-6xl px-5 sm:px-8">
            <div className="max-w-[42rem] space-y-4">
              <p className="eyebrow text-blue">The marker, in full</p>
              <h2 className="font-display text-3xl leading-tight text-blue-900">
                What the marker says
              </h2>
              <Draft />
              <p>
                On this ground, from 1867, Thomas Lake Harris and the Brotherhood of the New Life
                planted vines along the Lake Erie shore, at a community called Salem-on-Erie.
                <Cite n={[1, 3]} />
              </p>
              <p>
                Among them were Laurence Oliphant, who gave up his seat in Parliament, and
                students sent out of Satsuma in secret, who later helped shape modern Japan.
                <Cite n={[1, 2]} />
              </p>
              <p>
                The house that stands here was the home of Harris and his inner circle. The vines
                they planted are the vineyard&apos;s oldest rows.
                <Cite n={[1, 3]} />
              </p>
              <h3 className="pt-2 text-xl font-semibold">Where this comes from</h3>
              <ol className="list-none space-y-2 p-0 text-sm text-stone">
                {markerSources.map((s) => (
                  <li
                    key={s.id}
                    id={`source-${s.id}`}
                    className="scroll-mt-24 grid grid-cols-[2rem_1fr] gap-1"
                  >
                    <span>{s.id}.</span>
                    <span>{s.citation}</span>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </section>
      </main>
      <Footer />
      <div className="sticky bottom-0 z-40 flex border-t border-blue-50 bg-white px-5 py-3 md:hidden">
        <Link href={requestHref} className={`${buttonClass} flex-1`}>
          Request a talk or visit
        </Link>
      </div>
    </>
  );
}
