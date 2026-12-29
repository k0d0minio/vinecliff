// Quote calculation. Money is integer cents throughout; formatting happens at
// the edge. Weekly rates apply per full 7-night block with the remainder at
// the nightly rate — the standard vacation-rental convention.
import { addDays, diffDays, type ISODate } from "./dates";

export type SpacePricing = {
  isEvent: boolean;
  nightlyRateCents: number;
  weeklyRateCents: number | null;
  cleaningFeeCents: number;
  /** Seasonal and discount fields; absent or null = not used for this space. */
  summerRateCents?: number | null;
  /** "MM-DD", inclusive. */
  summerStart?: string;
  summerEnd?: string;
  weeklyDiscountPct?: number | null;
  monthlyDiscountPct?: number | null;
  petFeeCents?: number;
};

/** Nights in one "month" for the monthly discount. */
export const MONTH_NIGHTS = 28;

export type QuoteLine = { label: string; amountCents: number };

export type Quote = {
  /** Nights for stays; event days for event spaces. */
  nights: number;
  lines: QuoteLine[];
  totalCents: number;
};

export function formatMoney(cents: number): string {
  const dollars = cents / 100;
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: Number.isInteger(dollars) ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(dollars);
}

/** "night" / "nights" for stays, "day" / "days" for event spaces. */
export function unitLabel(space: { isEvent: boolean }, count: number): string {
  const unit = space.isEvent ? "day" : "night";
  return count === 1 ? unit : `${unit}s`;
}

/** The nightly rate for one night, by the summer season ("MM-DD" ends). */
export function nightlyRateOn(space: SpacePricing, date: ISODate): number {
  if (!space.summerRateCents) return space.nightlyRateCents;
  const start = space.summerStart ?? "05-01";
  const end = space.summerEnd ?? "10-31";
  const md = date.slice(5);
  const inSummer = start <= end ? md >= start && md <= end : md >= start || md <= end;
  return inSummer ? space.summerRateCents : space.nightlyRateCents;
}

export function computeQuote(
  space: SpacePricing,
  startDate: ISODate,
  endDate: ISODate,
  options: { pet?: boolean } = {}
): Quote {
  const nights = Math.max(0, diffDays(startDate, endDate));
  const lines: QuoteLine[] = [];
  const weeklyPct = space.weeklyDiscountPct ?? 0;
  const monthlyPct = space.monthlyDiscountPct ?? 0;

  if (space.summerRateCents || weeklyPct || monthlyPct) {
    const rates: number[] = [];
    for (let i = 0; i < nights; i++) rates.push(nightlyRateOn(space, addDays(startDate, i)));
    const counts = new Map<number, number>();
    for (const rate of rates) counts.set(rate, (counts.get(rate) ?? 0) + 1);
    for (const [rate, count] of [...counts].sort((a, b) => a[0] - b[0])) {
      lines.push({
        label: `${count} ${unitLabel(space, count)} × ${formatMoney(rate)}`,
        amountCents: count * rate,
      });
    }
    const sum = (from: number, to: number) =>
      rates.slice(from, to).reduce((a, b) => a + b, 0);
    const months = monthlyPct ? Math.floor(nights / MONTH_NIGHTS) : 0;
    const weeks = weeklyPct ? Math.floor((nights - months * MONTH_NIGHTS) / 7) : 0;
    if (months > 0) {
      lines.push({
        label: `Monthly discount (${monthlyPct}% off ${months * MONTH_NIGHTS} nights)`,
        amountCents: -Math.round((sum(0, months * MONTH_NIGHTS) * monthlyPct) / 100),
      });
    }
    if (weeks > 0) {
      const from = months * MONTH_NIGHTS;
      lines.push({
        label: `Weekly discount (${weeklyPct}% off ${weeks * 7} nights)`,
        amountCents: -Math.round((sum(from, from + weeks * 7) * weeklyPct) / 100),
      });
    }
  } else if (space.weeklyRateCents && nights >= 7) {
    const weeks = Math.floor(nights / 7);
    const remainder = nights % 7;
    lines.push({
      label: `${weeks} ${weeks === 1 ? "week" : "weeks"} × ${formatMoney(space.weeklyRateCents)}`,
      amountCents: weeks * space.weeklyRateCents,
    });
    if (remainder > 0) {
      lines.push({
        label: `${remainder} ${unitLabel(space, remainder)} × ${formatMoney(space.nightlyRateCents)}`,
        amountCents: remainder * space.nightlyRateCents,
      });
    }
  } else if (nights > 0) {
    lines.push({
      label: `${nights} ${unitLabel(space, nights)} × ${formatMoney(space.nightlyRateCents)}`,
      amountCents: nights * space.nightlyRateCents,
    });
  }

  if (nights > 0 && space.cleaningFeeCents > 0) {
    lines.push({ label: "Cleaning & turnover", amountCents: space.cleaningFeeCents });
  }

  if (nights > 0 && options.pet && (space.petFeeCents ?? 0) > 0) {
    lines.push({ label: "Pet fee", amountCents: space.petFeeCents ?? 0 });
  }

  return {
    nights,
    lines,
    totalCents: lines.reduce((sum, line) => sum + line.amountCents, 0),
  };
}
