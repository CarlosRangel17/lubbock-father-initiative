import { safeAssetUrl, safeHttpUrl, parseBool } from "../lib/sheets";

export type CommunityEvent = {
  id: string;
  title: string;
  /** Badge shown on flyer cards, e.g. "Upcoming", "Quarterly Dad Café", "Family Night". */
  badge: string;
  /** Human-readable date, e.g. "Tuesday, December 22, 2026". */
  dateLabel: string;
  timeLabel?: string;
  location?: string;
  /** ISO date (YYYY-MM-DD). Used only to mark events as past. */
  isoDate?: string;
  summary?: string;
  perks: string[];
  flyerSrc: string;
  flyerAlt: string;
  registerUrl?: string;
  featured: boolean;
};

/** Built-in dataset (the three real flyers). Replaced when VITE_EVENTS_CSV_URL loads successfully. */
export const defaultEvents: CommunityEvent[] = [
  {
    id: "dad-cafe-dec-2026",
    title: "Dad Café: Build, Sip & Connect",
    badge: "Upcoming",
    dateLabel: "Tuesday, December 22, 2026",
    timeLabel: "6:00–8:00 PM",
    location: "YWCA Lubbock",
    isoDate: "2026-12-22",
    summary: "Make sweet memories together. Registration required.",
    perks: ["Gingerbread House Making", "Hot Chocolate Bar", "Meal & Childcare Provided"],
    flyerSrc: "/images/events/dad-cafe-dec-2026.png",
    flyerAlt:
      "Dad Café flyer: Build, Sip and Connect. Tuesday, December 22, 2026, 6 to 8 PM at YWCA Lubbock. Gingerbread house making, hot chocolate bar, meal and childcare provided. Registration required at forms.gle/osxSz9HqfBhiRJEK9.",
    registerUrl: "https://forms.gle/osxSz9HqfBhiRJEK9",
    featured: true,
  },
  {
    id: "1st-and-dads",
    title: "1st & Dads: Food, Football & Fatherhood",
    badge: "Quarterly Dad Café",
    dateLabel: "Thursday, November 12",
    timeLabel: "6:30–8:30 PM",
    location: "YWCA Lubbock",
    isoDate: "2026-11-12",
    perks: ["Food provided", "Football viewing", "Real conversations", "Support & connection"],
    flyerSrc: "/images/events/1st-and-dads.png",
    flyerAlt:
      "1st and Dads flyer: Food, football and fatherhood. Thursday, November 12, 6:30 to 8:30 PM. Food provided, football viewing, real conversations, support and connection.",
    featured: false,
  },
  {
    id: "christmas-movie-night",
    title: "Christmas Movie Night for Dads and Their Kids",
    badge: "Family Night",
    dateLabel: "December 11",
    timeLabel: "6:00 PM",
    location: "YWCA Ballroom 2",
    isoDate: "2026-12-11",
    perks: ["Free event", "Free popcorn & hot chocolate", "Texas Tech Basketball ticket raffle"],
    flyerSrc: "/images/events/christmas-movie-night.png",
    flyerAlt:
      "Christmas Movie Night flyer for dads and their kids, featuring Home Alone. December 11 at 6 PM in YWCA Ballroom 2. Free event with free popcorn and hot chocolate, plus a Texas Tech basketball ticket raffle.",
    featured: false,
  },
];

const slug = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

/**
 * Maps one CSV record to an event. Expected columns (header names are case-insensitive):
 *   title, flyer_url, date_label, time_label, location, badge, summary,
 *   perks (separate with "|"), register_url, iso_date (YYYY-MM-DD), featured (true/false)
 * Rows without a title or a usable flyer_url are skipped.
 */
export function eventFromRecord(rec: Record<string, string>): CommunityEvent | null {
  const title = rec.title?.trim();
  const flyerSrc = safeAssetUrl(rec.flyer_url);
  if (!title || !flyerSrc) return null;
  return {
    id: slug(rec.id || title) || title,
    title,
    badge: rec.badge?.trim() || "Community Event",
    dateLabel: rec.date_label?.trim() || "",
    timeLabel: rec.time_label?.trim() || undefined,
    location: rec.location?.trim() || undefined,
    isoDate: /^\d{4}-\d{2}-\d{2}$/.test(rec.iso_date ?? "") ? rec.iso_date : undefined,
    summary: rec.summary?.trim() || undefined,
    perks: (rec.perks ?? "")
      .split("|")
      .map((p) => p.trim())
      .filter(Boolean),
    flyerSrc,
    flyerAlt: `${title} flyer${rec.date_label ? `, ${rec.date_label}` : ""}`,
    registerUrl: safeHttpUrl(rec.register_url),
    featured: parseBool(rec.featured),
  };
}

export function isPastEvent(e: CommunityEvent, now = new Date()): boolean {
  if (!e.isoDate) return false;
  const end = new Date(`${e.isoDate}T23:59:59`);
  return end.getTime() < now.getTime();
}

/** Featured card: first row flagged `featured`, otherwise the first upcoming event with a registration link. */
export function pickFeatured(events: CommunityEvent[]): CommunityEvent | undefined {
  return (
    events.find((e) => e.featured && !isPastEvent(e)) ??
    events.find((e) => e.registerUrl && !isPastEvent(e))
  );
}
