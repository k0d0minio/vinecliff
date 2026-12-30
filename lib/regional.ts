// Rules for the Around us partners and regional events: validation of what the
// admin types, and which events are still upcoming. Pure, so it is testable.

export const LIMITS = { name: 120, line: 300, link: 500 } as const;

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

/** True only for an http:// or https:// address that parses as a URL. */
export function isWebAddress(value: string): boolean {
  if (!/^https?:\/\//i.test(value)) return false;
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

export type Checked<T> = { ok: true; value: T } | { ok: false; error: string };

export type PartnerInput = {
  name: string;
  line: string;
  link: string;
  picture: string;
};

export function checkPartner(input: PartnerInput): Checked<{
  name: string;
  line: string | null;
  link: string;
  picture: string | null;
}> {
  const name = input.name.trim().slice(0, LIMITS.name);
  const line = input.line.trim().slice(0, LIMITS.line);
  const link = input.link.trim().slice(0, LIMITS.link);
  const picture = input.picture.trim().slice(0, LIMITS.link);
  if (!name) return { ok: false, error: "Add the partner's name." };
  if (!link) return { ok: false, error: "Add the partner's link." };
  if (!isWebAddress(link)) {
    return { ok: false, error: "The link must start with http:// or https://." };
  }
  if (picture && !isWebAddress(picture)) {
    return { ok: false, error: "The picture address must start with http:// or https://." };
  }
  return { ok: true, value: { name, line: line || null, link, picture: picture || null } };
}

export type EventInput = {
  title: string;
  startDate: string;
  endDate: string;
  place: string;
  link: string;
};

export function checkEvent(input: EventInput): Checked<{
  title: string;
  startDate: string;
  endDate: string | null;
  place: string | null;
  link: string | null;
}> {
  const title = input.title.trim().slice(0, LIMITS.name);
  const startDate = input.startDate.trim();
  const endDate = input.endDate.trim();
  const place = input.place.trim().slice(0, LIMITS.line);
  const link = input.link.trim().slice(0, LIMITS.link);
  if (!title) return { ok: false, error: "Add the event's title." };
  if (!DATE_PATTERN.test(startDate)) return { ok: false, error: "Add the start date." };
  if (endDate && !DATE_PATTERN.test(endDate)) {
    return { ok: false, error: "The end date doesn't look right." };
  }
  if (endDate && endDate < startDate) {
    return { ok: false, error: "The end date can't be before the start date." };
  }
  if (link && !isWebAddress(link)) {
    return { ok: false, error: "The link must start with http:// or https://." };
  }
  return {
    ok: true,
    value: { title, startDate, endDate: endDate || null, place: place || null, link: link || null },
  };
}

/**
 * An event is upcoming until its end date has passed; with no end date it
 * counts as ending on its start date. `today` is the estate's calendar date.
 */
export function isUpcoming(
  event: { startDate: string; endDate: string | null },
  today: string
): boolean {
  return (event.endDate ?? event.startDate) >= today;
}

// Dates are plain "YYYY-MM-DD" strings saved as the estate's (America/New_York)
// calendar date; they are formatted at UTC midnight so no server zone shifts them.
function part(date: string, options: Intl.DateTimeFormatOptions): string {
  return new Intl.DateTimeFormat("en-US", { ...options, timeZone: "UTC" }).format(
    new Date(`${date}T00:00:00Z`)
  );
}

/** Month (short) and day of the start date, for the event's date block. */
export function dateBlock(startDate: string): { month: string; day: string } {
  return { month: part(startDate, { month: "short" }), day: part(startDate, { day: "numeric" }) };
}

/** "Sat 17 January", "Sat 7 – Sun 8 February" or "Fri 26 June – Sun 5 July". */
export function eventDates(startDate: string, endDate: string | null): string {
  const day = (d: string) => `${part(d, { weekday: "short" })} ${part(d, { day: "numeric" })}`;
  const month = (d: string) => part(d, { month: "long" });
  if (!endDate || endDate === startDate) return `${day(startDate)} ${month(startDate)}`;
  if (month(startDate) === month(endDate)) return `${day(startDate)} – ${day(endDate)} ${month(endDate)}`;
  return `${day(startDate)} ${month(startDate)} – ${day(endDate)} ${month(endDate)}`;
}
