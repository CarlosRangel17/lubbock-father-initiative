import { Quote } from "lucide-react";
import { testimonials as sampleTestimonials, type Testimonial } from "../data/content";
import { parseBool, useSheetRows } from "../lib/sheets";
import { SectionHead } from "./ui";

const CSV_URL: string | undefined = import.meta.env.VITE_TESTIMONIALS_CSV_URL;

/** CSV columns: quote, author, role_or_week, featured. Rows without a quote are skipped. */
function testimonialFromRecord(rec: Record<string, string>): Testimonial | null {
  const quote = rec.quote?.trim();
  if (!quote) return null;
  return {
    quote,
    who: rec.author?.trim() || "YWCA dad",
    meta: rec.role_or_week?.trim() ?? "",
    featured: parseBool(rec.featured),
  };
}

function Skeleton() {
  return (
    <div className="columns-1 gap-4 sm:columns-2 lg:columns-3 [&>*]:mb-4" aria-busy="true" aria-label="Loading stories">
      {[0, 1, 2].map((i) => (
        <div key={i} className="break-inside-avoid animate-pulse rounded-xl border border-border bg-card p-6">
          <div className="h-6 w-6 rounded bg-muted" />
          <div className="mt-4 space-y-2">
            <div className="h-3 rounded bg-muted" />
            <div className="h-3 rounded bg-muted" />
            <div className="h-3 w-2/3 rounded bg-muted" />
          </div>
        </div>
      ))}
    </div>
  );
}

export default function Testimonials() {
  const { status, rows } = useSheetRows(CSV_URL, testimonialFromRecord);
  const live = status === "live";
  // Featured quotes lead the grid (stable sort keeps sheet order within each group).
  const items = live ? [...rows].sort((a, b) => Number(b.featured) - Number(a.featured)) : sampleTestimonials;

  return (
    <section id="stories" className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
      <SectionHead kicker="In their words" title="What changes when dads show up together.">
        Reflections, group moments, and cohort summaries.
      </SectionHead>
      {status === "loading" ? (
        <Skeleton />
      ) : (
        <div className="columns-1 gap-4 sm:columns-2 lg:columns-3 [&>*]:mb-4">
          {items.map((t, i) => (
            <figure
              key={`${i}-${t.quote.slice(0, 24)}`}
              className={`break-inside-avoid rounded-xl border p-6 ${
                t.featured ? "border-transparent bg-hero text-white" : "border-border bg-card"
              }`}
            >
              <Quote size={24} className={t.featured ? "text-gold" : "text-orange"} aria-hidden />
              <blockquote
                className={`mt-3 leading-relaxed ${i === 0 ? "font-display text-xl font-bold" : "text-base"}`}
              >
                {t.quote}
              </blockquote>
              <figcaption className="mt-4 border-t border-current/15 pt-3 text-sm">
                <span className="font-bold">{t.who}</span>
                {t.meta && <span className={t.featured ? "text-white/70" : "text-muted-foreground"}> · {t.meta}</span>}
              </figcaption>
            </figure>
          ))}
        </div>
      )}
      {!live && status !== "loading" && (
        <p className="mt-2 text-sm text-muted-foreground">
          Sample wording shown as placeholders. Replace with approved quotes from graduates before publishing.
        </p>
      )}
    </section>
  );
}
