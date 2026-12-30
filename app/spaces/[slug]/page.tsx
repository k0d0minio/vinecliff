import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Check, Phone, ShieldCheck, Users } from "lucide-react";
import { Nav } from "@/app/components/nav";
import { Footer } from "@/app/components/footer";
import { houseRules, site } from "@/lib/site";
import {
  getActiveSpaces,
  getSpacePhotos,
  getAvailabilityData,
  getSpaceBySlug,
} from "@/lib/db/queries";
import { getCancellationPolicy } from "@/lib/settings";
import { blockedRanges, bookingWindow } from "@/lib/booking/availability";
import { todayAtEstate } from "@/lib/booking/dates";
import { formatMoney } from "@/lib/booking/pricing";
import { BookingPanel, type PanelSpace } from "./booking-panel";

// Availability must always be live — never prerender or cache this page.
export const dynamic = "force-dynamic";

type Params = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  try {
    const space = await getSpaceBySlug(slug);
    if (space?.active) {
      return {
        title: space.name,
        description: space.blurb,
        alternates: { canonical: `/spaces/${space.slug}` },
      };
    }
  } catch {
    // fall through to the default
  }
  return { title: "Our spaces" };
}

export default async function SpacePage({ params }: Params) {
  const { slug } = await params;
  const space = await getSpaceBySlug(slug);
  if (!space || !space.active) notFound();

  const today = todayAtEstate();
  const window = bookingWindow(space, today);
  const [availability, policy, allSpaces, photos] = await Promise.all([
    getAvailabilityData(today, window.lastEnd),
    getCancellationPolicy(),
    getActiveSpaces(),
    getSpacePhotos(space.id).catch(() => []),
  ]);
  const hero = photos[0] ?? { url: space.image, alt: space.name };
  const morePhotos = photos.slice(1);
  const blocked = blockedRanges(space, availability.bookings, availability.blackouts);

  const panelSpace: PanelSpace = {
    id: space.id,
    slug: space.slug,
    name: space.name,
    isEvent: space.isEvent,
    blocksEstate: space.blocksEstate,
    minNights: space.minNights,
    maxGuests: space.maxGuests,
    bufferDays: space.bufferDays,
    minLeadDays: space.minLeadDays,
    maxHorizonMonths: space.maxHorizonMonths,
    nightlyRateCents: space.nightlyRateCents,
    weeklyRateCents: space.weeklyRateCents,
    cleaningFeeCents: space.cleaningFeeCents,
    summerRateCents: space.summerRateCents,
    summerStart: space.summerStart,
    summerEnd: space.summerEnd,
    weeklyDiscountPct: space.weeklyDiscountPct,
    monthlyDiscountPct: space.monthlyDiscountPct,
    petFeeCents: space.petFeeCents,
  };

  const unit = space.isEvent ? "day" : "night";
  const paragraphs = space.description.split(/\n\n+/).filter(Boolean);
  const otherSpaces = allSpaces.filter((s) => s.id !== space.id);

  const seasonal = space.summerRateCents != null;
  const rateRows: Array<[string, string]> = [
    ...(seasonal
      ? ([
          [`Per ${unit}, winter`, formatMoney(space.nightlyRateCents)],
          [`Per ${unit}, summer`, formatMoney(space.summerRateCents!)],
        ] as Array<[string, string]>)
      : ([[`Per ${unit}`, formatMoney(space.nightlyRateCents)]] as Array<[string, string]>)),
    ...(space.weeklyDiscountPct
      ? ([["By the week", `${space.weeklyDiscountPct}% off`]] as Array<[string, string]>)
      : []),
    ...(space.monthlyDiscountPct
      ? ([["By the month", `${space.monthlyDiscountPct}% off`]] as Array<[string, string]>)
      : []),
    ...(space.petFeeCents > 0
      ? ([["Pet fee", formatMoney(space.petFeeCents)]] as Array<[string, string]>)
      : []),
    ...(space.weeklyRateCents
      ? ([["Per week (7+ nights)", formatMoney(space.weeklyRateCents)]] as Array<[string, string]>)
      : []),
    ...(space.cleaningFeeCents > 0
      ? ([["Cleaning & turnover", formatMoney(space.cleaningFeeCents)]] as Array<[string, string]>)
      : []),
    ["Minimum", `${space.minNights} ${unit}${space.minNights === 1 ? "" : "s"}`],
  ];

  return (
    <>
      <Nav />
      <main>
        {/* Hero */}
        <section className="relative flex min-h-[52vh] items-end overflow-hidden">
          <Image
            src={hero.url}
            alt={hero.alt}
            fill
            priority
            quality={85}
            sizes="100vw"
            className="object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-blue-900/55 via-blue-900/20 to-blue-900/75" />
          <div className="relative z-10 mx-auto w-full max-w-6xl px-5 pb-12 pt-40 sm:px-8 sm:pb-16">
            <Link
              href="/#spaces"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-white/80 transition-colors hover:text-white"
            >
              <ArrowLeft className="size-4" />
              All spaces
            </Link>
            <p className="mt-6 eyebrow text-white">{space.kind}</p>
            <h1 className="mt-3 font-display text-4xl font-light leading-[1.05] text-white sm:text-6xl">
              {space.name}
            </h1>
            <p className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-1 text-sm text-white/80">
              <span>{space.age}</span>
              <span className="inline-flex items-center gap-1.5">
                <Users className="size-4" />
                Up to {space.maxGuests} guests
              </span>
              <span className="font-medium text-white">
                From {formatMoney(space.nightlyRateCents)} / {unit}
              </span>
            </p>
          </div>
        </section>

        {/* Body */}
        <section className="bg-white py-16 sm:py-20">
          <div className="mx-auto grid max-w-6xl gap-12 px-5 sm:px-8 lg:grid-cols-[1fr_26.5rem] lg:gap-16">
            <div>
              {paragraphs.map((para, i) => (
                <p
                  key={i}
                  className="mt-5 max-w-2xl text-pretty text-base leading-relaxed text-blue-900 first:mt-0 sm:text-lg"
                >
                  {para}
                </p>
              ))}

              {morePhotos.length > 0 ? (
                <div className="mt-10 grid gap-3 sm:grid-cols-2">
                  {morePhotos.map((photo) => (
                    <div key={photo.id} className="relative aspect-4/3 overflow-hidden rounded-sm">
                      <Image
                        src={photo.url}
                        alt={photo.alt}
                        fill
                        sizes="(max-width: 1024px) 100vw, 420px"
                        className="object-cover"
                      />
                    </div>
                  ))}
                </div>
              ) : null}

              <h2 className="mt-12 font-display text-2xl text-blue">What you&apos;ll find</h2>
              <ul className="mt-5 grid max-w-2xl grid-cols-1 gap-x-6 gap-y-3 sm:grid-cols-2">
                {space.features.map((feature) => (
                  <li key={feature} className="flex items-center gap-2.5 text-sm text-blue-900">
                    <Check className="size-4 shrink-0 text-blue" />
                    {feature}
                  </li>
                ))}
              </ul>

              <h2 className="mt-12 font-display text-2xl text-blue">Rates</h2>
              <dl className="mt-5 max-w-md divide-y divide-stone/30 rounded-sm border border-stone/30 bg-white px-5">
                {rateRows.map(([label, value]) => (
                  <div key={label} className="flex items-center justify-between py-3">
                    <dt className="text-sm text-stone">{label}</dt>
                    <dd className="text-sm font-medium text-blue-900">{value}</dd>
                  </div>
                ))}
              </dl>
              {space.blocksEstate ? (
                <p className="mt-4 flex max-w-md items-start gap-2 text-sm text-stone">
                  <ShieldCheck className="mt-0.5 size-4 shrink-0 text-blue" />
                  Confirmed bookings reserve the whole estate, so your party has the grounds
                  entirely to itself.
                </p>
              ) : null}

              {!space.isEvent ? (
                <>
                  <h2 className="mt-12 font-display text-2xl text-blue">House rules</h2>
                  <p className="mt-4 max-w-2xl text-pretty text-sm leading-relaxed text-stone">
                    {houseRules}
                  </p>
                </>
              ) : null}

              {policy ? (
                <>
                  <h2 className="mt-12 font-display text-2xl text-blue">Good to know</h2>
                  <p className="mt-4 max-w-2xl text-pretty text-sm leading-relaxed text-stone">
                    {policy}
                  </p>
                </>
              ) : null}

              <p className="mt-10 text-sm text-blue-900">
                Questions before you book?{" "}
                <a
                  href={site.phoneHref}
                  className="inline-flex items-center gap-1.5 font-medium text-blue hover:text-blue-900"
                >
                  <Phone className="size-3.5" />
                  {site.phone}
                </a>{" "}
                or{" "}
                <Link href="/enquire" className="font-medium text-blue hover:text-blue-900">
                  send an enquiry
                </Link>
                .
              </p>
            </div>

            <div className="lg:sticky lg:top-24 lg:self-start">
              <BookingPanel
                space={panelSpace}
                blocked={blocked}
                today={today}
              />
            </div>
          </div>
        </section>

        {/* Other spaces */}
        {otherSpaces.length > 0 ? (
          <section className="border-t border-stone/30 bg-blue-50 py-12">
            <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-8 gap-y-3 px-5 sm:px-8">
              <span className="eyebrow text-blue-900">Also on the estate</span>
              {otherSpaces.map((s) => (
                <Link
                  key={s.id}
                  href={`/spaces/${s.slug}`}
                  className="font-display text-lg text-blue transition-colors hover:text-blue-900"
                >
                  {s.name}
                </Link>
              ))}
            </div>
          </section>
        ) : null}
      </main>
      <Footer />
    </>
  );
}
