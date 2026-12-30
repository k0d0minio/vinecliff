import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowRight, BookOpen, ExternalLink } from "lucide-react";
import { Reveal, Stagger, StaggerItem } from "@/app/components/motion";
import { buttonVariants } from "@/app/components/ui/button";
import { cn } from "@/lib/utils";
import { figures, sources, timeline } from "@/lib/history";
import { Cite } from "./cite";

/* ------------------------------------------------------------------ */
/*  Hero                                                               */
/* ------------------------------------------------------------------ */

export function HistoryHero() {
  return (
    <section className="relative flex h-[82svh] min-h-[560px] w-full items-end overflow-hidden">
      <Image
        src="/img/full-view.jpg"
        alt="The Vine Cliff estate at dusk, on the land of the 19th-century Brotherhood of the New Life"
        fill
        priority
        quality={88}
        sizes="100vw"
        className="object-cover object-center"
      />
      <div className="absolute inset-0 bg-gradient-to-b from-blue-900/70 via-blue-900/45 to-blue-900/92" />

      <div className="relative z-10 mx-auto w-full max-w-6xl px-5 pb-16 sm:px-8 sm:pb-24">
        <Reveal>
          <p className="eyebrow text-white">The History · Brocton and Portland, NY, from 1867</p>
          <h1 className="mt-5 max-w-3xl font-display text-[2.6rem] font-light leading-[1.03] text-white text-balance sm:text-6xl lg:text-7xl">
            The Brotherhood who
            <br className="hidden sm:block" />{" "}
            <span className="italic text-white">planted these vines</span>
          </h1>
          <p className="mt-6 max-w-xl text-pretty text-base leading-relaxed text-white/85 sm:text-lg">
            This house on the Lake Erie shore was the home of Thomas Lake Harris and his
            inner circle, at the heart of a community of about 2,000 acres. Its story
            entwines an English-born prophet, a Member of Parliament who gave up his seat,
            and young students sent out of Satsuma in secret.
          </p>
        </Reveal>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/*  Lede / overview                                                    */
/* ------------------------------------------------------------------ */

export function HistoryLede() {
  return (
    <section className="relative bg-white py-20 sm:py-28">
      <div className="mx-auto max-w-3xl px-5 sm:px-8">
        <Reveal>
          <p className="eyebrow text-blue">A brief history</p>
          <h2 className="mt-4 font-display text-3xl font-light leading-tight text-blue text-balance sm:text-4xl">
            From “Salem-on-Erie” to Vine Cliff
          </h2>
        </Reveal>
        <Reveal delay={0.1}>
          <div className="mt-7 space-y-5 text-pretty text-lg leading-relaxed text-blue-900">
            <p>
              In October 1867 the Reverend Thomas Lake Harris moved his Brotherhood of the New
              Life from Amenia, in Dutchess County, to Portland and Brocton, on the shore of
              Lake Erie, with about{" "}
              <strong className="font-medium text-blue">2,000 acres</strong> of farmland and
              some seventy-five people. <Cite n={[1, 3]} /> The village by the railroad was
              called <em>Salem-on-Erie</em>. The house Harris bought from Hiram Addison Burton
              and renamed <strong className="font-medium text-blue">Vine Cliff</strong> became
              his home and the base of his operations.
              <Cite n={[1, 3, 6]} />
            </p>
            <p>
              The Brotherhood belonged to the Third Great Awakening, a time of religious
              activism and social reform. For about thirty years, at three different
              locations, it survived, and it evolved into a pioneering wine-making operation
              in Santa Rosa, California that lasted until 1932.
              <Cite n={1} />
            </p>
            <p>
              What followed reads like a novel: a British Member of Parliament who resigned
              his seat to work in these fields; young Satsuma students who studied here half
              of each day; and a prophet who spent only about six of the colony’s fourteen
              years on site before heading west.
              <Cite n={[1, 2]} />
            </p>
          </div>
        </Reveal>

        <Reveal delay={0.15}>
          <figure className="mt-12 border-l-2 border-green pl-6">
            <blockquote className="font-display text-2xl font-light italic leading-snug text-blue sm:text-3xl">
              “One can scarcely put in an evening or day more agreeably than by visiting the Brotherhood of the New Life at Salem-on-Erie.”
            </blockquote>
            <figcaption className="mt-3 text-sm text-stone">
              — Fredonia Censor, 30 July 1873, on a visit by the Fredonia Cornet Band
              <Cite n={1} />
            </figcaption>
          </figure>
        </Reveal>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/*  Timeline                                                           */
/* ------------------------------------------------------------------ */

export function HistoryTimeline() {
  return (
    <section className="relative overflow-hidden bg-blue-50 py-20 sm:py-28">
      <div className="mx-auto max-w-4xl px-5 sm:px-8">
        <Reveal className="max-w-2xl">
          <p className="eyebrow text-blue">The story, year by year</p>
          <h2 className="mt-4 font-display text-3xl font-light leading-tight text-blue text-balance sm:text-4xl">
            A timeline of the estate
          </h2>
        </Reveal>

        <div className="mt-14 space-y-0">
          {timeline.map((e, i) => (
            <Reveal key={e.year} y={24}>
              <div className="group relative grid grid-cols-[4.5rem_1fr] gap-7 sm:grid-cols-[7rem_1fr] sm:gap-14">
                {/* year rail */}
                <div className="text-right">
                  <span className="font-display text-lg text-blue sm:text-xl">{e.year}</span>
                </div>
                {/* line + node */}
                <div className="relative pb-12">
                  <span className="absolute -left-[1.38rem] top-1.5 size-3 rounded-full border-2 border-blue bg-white sm:-left-[2.28rem]" />
                  {i < timeline.length - 1 && (
                    <span className="absolute -left-4 top-4 h-full w-px bg-blue-900/15 sm:-left-[1.9rem]" />
                  )}
                  <h3 className="font-display text-xl text-blue">{e.title}</h3>
                  <p className="mt-2 text-pretty leading-relaxed text-blue-900">
                    {e.body}
                    <Cite n={e.cites} />
                  </p>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/*  The people                                                         */
/* ------------------------------------------------------------------ */

export function HistoryFigures() {
  return (
    <section className="relative bg-white py-20 sm:py-28">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <Reveal className="max-w-2xl">
          <p className="eyebrow text-blue">The people</p>
          <h2 className="mt-4 font-display text-3xl font-light leading-tight text-blue text-balance sm:text-4xl">
            Three lives bound to this land
          </h2>
        </Reveal>

        <div className="mt-14 space-y-16 sm:space-y-24">
          {figures.map((f, i) => (
            <Reveal key={f.id} delay={0.05}>
              <article
                className={cn(
                  "grid items-center gap-8 lg:grid-cols-5 lg:gap-14",
                  i % 2 === 1 && "lg:[&>figure]:order-2"
                )}
              >
                <figure className="lg:col-span-2">
                  <div className="relative mx-auto aspect-4/5 w-full max-w-xs overflow-hidden rounded-sm bg-blue-900/5 shadow-soft sm:max-w-sm">
                    <Image
                      src={f.image}
                      alt={f.alt}
                      fill
                      quality={85}
                      sizes="(max-width: 1024px) 80vw, 40vw"
                      className="object-cover object-top sepia-[0.15]"
                    />
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-blue-900/85 to-transparent p-5 pt-12">
                      <p className="font-display text-xl text-white">{f.name}</p>
                      <p className="text-xs text-white/70">{f.life} · {f.role}</p>
                    </div>
                  </div>
                </figure>

                <div className="lg:col-span-3">
                  <p className="eyebrow text-stone">{f.role}</p>
                  <h3 className="mt-2 font-display text-2xl font-light text-blue sm:text-3xl">
                    {f.name}
                  </h3>
                  <div className="mt-5 space-y-4 text-pretty leading-relaxed text-blue-900">
                    {f.paragraphs.map((p, j) => (
                      <p key={j}>
                        {p.text}
                        <Cite n={p.cites} />
                      </p>
                    ))}
                  </div>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/*  The vineyards (scale)                                              */
/* ------------------------------------------------------------------ */

const scaleStats = [
  { value: "2,000+", label: "Acres bought by the Brotherhood", cite: 1 },
  { value: "160,000", label: "Pounds of grapes recorded in 1874", cite: 1 },
  { value: "65,000", label: "Gallons the wine cellar could store in 1873", cite: 1 },
] as const;

export function HistoryVineyards() {
  return (
    <section className="relative overflow-hidden bg-blue-900 py-20 text-white sm:py-28">
      <div className="mx-auto max-w-5xl px-5 sm:px-8">
        <Reveal className="max-w-3xl">
          <p className="eyebrow text-white">A working vineyard</p>
          <h2 className="mt-4 font-display text-3xl font-light leading-tight text-white text-balance sm:text-4xl">
            The vines and the wine cellar
          </h2>
          <p className="mt-6 text-pretty text-lg leading-relaxed text-white/80">
            Harris had grown vines in greenhouses since Amenia and wanted to grow them out of
            doors. Having invested in Rogers hybrids, from which he selected the Salem, he put
            Dr. John Hyde in charge of the wine at Brocton, first as a separate business, the Lake Erie and Missouri Wine
            Co. Hyde oversaw an arched stone wine cellar 20 feet wide and 100 feet long, with
            a two-storey building over it, and as the vines matured the community sold its
            dairy cows and gave its energy to wine.
            <Cite n={1} className="text-white/80" /> After the wine cellar was finished in 1870, about 15,000
            gallons were expected that season; the grape crop of 1875 was very poor, and in
            March 1876 Ryckman, Day &amp; Co. bought the community’s 22,000 gallons.
            <Cite n={[1, 2]} className="text-white/80" /> Brotherhood wines were also sold in New York, and the
            Brotherhood Wine Company, started by the former member Jesse Emerson, carries
            the name on.
            <Cite n={[1, 6]} className="text-white/80" /> In 2021 the team learned that the Salem grape stock is still
            available through the Cornell Cooperative Extension heirloom program, and on 20
            November it visited the “fabled” wine cellar, which had held up fairly well over
            more than 150 years.
            <Cite n={[6, 10]} className="text-white/80" /> As John Slater of the team put it, Brocton became the
            “Buckle of the Grape Belt” without a harbor on Lake Erie.
            <Cite n={8} className="text-white/80" />
          </p>
        </Reveal>

        <Stagger className="mt-14 grid grid-cols-1 gap-6 border-t border-white/15 pt-10 sm:grid-cols-3">
          {scaleStats.map((s) => (
            <StaggerItem key={s.label}>
              <p className="font-display text-4xl font-light text-white sm:text-5xl">
                {s.value}
              </p>
              <p className="mt-2 text-sm leading-snug text-white/70">
                {s.label}
                <Cite n={s.cite} className="text-white/80" />
              </p>
            </StaggerItem>
          ))}
        </Stagger>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/*  The estate today                                                   */
/* ------------------------------------------------------------------ */

export function HistoryToday() {
  return (
    <section className="relative bg-white py-20 sm:py-28">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
          <Reveal className="relative">
            <div className="relative aspect-4/3 overflow-hidden rounded-sm shadow-soft">
              <Image
                src="/img/house.jpg"
                alt="The Vine Cliff house today"
                fill
                quality={85}
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
            </div>
          </Reveal>
          <div>
            <Reveal>
              <p className="eyebrow text-blue">The History Project</p>
              <h2 className="mt-4 font-display text-3xl font-light leading-tight text-blue text-balance sm:text-4xl">
                A house and its history
              </h2>
            </Reveal>
            <Reveal delay={0.1}>
              <div className="mt-6 space-y-5 text-pretty text-lg leading-relaxed text-blue-900">
                <p>
                  Harris’s home was sold in 1884, and a map of 1916 shows new owners of Vine
                  Cliff. <Cite n={1} /> In 1938 the county took aerial photographs that still
                  show farmland around the house, and the New York State Thruway of the 1950s
                  absorbed part of the old Brotherhood land. The Historic Structures of
                  Chautauqua County database includes a reference to Vine Cliff.
                  <Cite n={[1, 4]} />
                </p>
                <p>
                  In 2021 the present owner, Billy Carlson, asked local historians to help him
                  understand the property. The team, with Jeff Adams as project manager, has
                  transcribed the Burton diaries, compared old maps, begun a title search and
                  sought a historical marker for Route 5. <Cite n={[5, 6, 8, 9, 10]} /> The house
                  has been remodelled with strict adherence to the integrity of its original
                  design and architecture.
                  <Cite n={5} />
                </p>
              </div>
            </Reveal>
            <Reveal delay={0.15}>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link
                  href="/#spaces"
                  className={buttonVariants({ variant: "primary", size: "md" })}
                >
                  Explore the spaces
                  <ArrowRight className="size-4" />
                </Link>
                <Link
                  href="/history/heritage"
                  className={buttonVariants({ variant: "outline", size: "md" })}
                >
                  Heritage: the marker, talks and visits
                </Link>
              </div>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/*  Sources                                                            */
/* ------------------------------------------------------------------ */

export function HistorySources() {
  return (
    <section className="relative border-t border-blue-900/10 bg-blue-50 py-20 sm:py-24">
      <div className="mx-auto max-w-3xl px-5 sm:px-8">
        <Reveal>
          <div className="flex items-center gap-3">
            <BookOpen className="size-5 text-blue" />
            <p className="eyebrow text-blue">Sources & further reading</p>
          </div>
          <h2 className="mt-4 font-display text-3xl font-light leading-tight text-blue text-balance sm:text-4xl">
            Where this history comes from
          </h2>
          <p className="mt-5 text-pretty leading-relaxed text-blue-900">
            The account above is drawn from the Vine Cliff History Project: a 2023 lecture
            presentation, a chronology of the Brotherhood, a county history and the notes of
            the project team’s meetings in 2021. Each footnote in the text points to its
            source below.
          </p>
        </Reveal>

        <Reveal delay={0.1}>
          <ol className="mt-10 space-y-4">
            {sources.map((s) => (
              <li
                key={s.id}
                id={`source-${s.id}`}
                className="scroll-mt-24 grid grid-cols-[2rem_1fr] gap-3 border-b border-blue-900/8 pb-4 text-sm leading-relaxed"
              >
                <span className="font-display text-base text-blue">{s.id}.</span>
                <div>
                  <span className="text-blue-900">{s.citation}</span>
                  {s.url && (
                    <a
                      href={s.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-1 inline-flex items-center gap-1 break-all text-blue underline-offset-2 hover:underline"
                    >
                      <ExternalLink className="size-3 shrink-0" />
                      <span className="break-all">{s.url}</span>
                    </a>
                  )}
                </div>
              </li>
            ))}
          </ol>
        </Reveal>

        <Reveal delay={0.15}>
          <p className="mt-8 text-xs leading-relaxed text-blue-900">
            A note on accuracy: the documents do not always agree. The community is counted at
            58 people in 1870 and at as many as 100 in other reports, and the first Satsuma
            party is given as 14 and as 15 students. Where accounts differ, the
            text says so, and some questions, such as the story of the Russian Jewish
            families, are still open.
          </p>
        </Reveal>

        <Reveal delay={0.2}>
          <Link
            href="/"
            className={cn(buttonVariants({ variant: "outline", size: "md" }), "mt-10")}
          >
            <ArrowLeft className="size-4" />
            Back to Vine Cliff
          </Link>
        </Reveal>
      </div>
    </section>
  );
}
