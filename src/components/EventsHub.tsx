import { useState } from "react";
import { Calendar, Check, Clock, ExternalLink, MapPin, ZoomIn } from "lucide-react";
import { defaultEvents, eventFromRecord, isPastEvent, pickFeatured, type CommunityEvent } from "../data/events";
import { useSheetRows } from "../lib/sheets";
import { telemetry } from "../lib/telemetry";
import Lightbox from "./Lightbox";
import { btnPrimary, SectionHead } from "./ui";

const CSV_URL: string | undefined = import.meta.env.VITE_EVENTS_CSV_URL;

type LightboxSource = "featured_event_card" | "flyer_showcase";

function badgeClass(badge: string) {
  const b = badge.toLowerCase();
  if (b.includes("upcoming")) return "bg-orange text-navy";
  if (b.includes("quarterly") || b.includes("café") || b.includes("cafe")) return "bg-gold text-navy";
  return "bg-navy text-white ring-1 ring-white/30";
}

export default function EventsHub() {
  const { status, rows } = useSheetRows(CSV_URL, eventFromRecord);
  const events: CommunityEvent[] = status === "live" ? rows : defaultEvents;
  const featured = pickFeatured(events);
  const [open, setOpen] = useState<CommunityEvent | null>(null);

  const openFlyer = (event: CommunityEvent, source: LightboxSource) => {
    telemetry.track("flyer_lightbox_open", { event_id: event.id, source });
    setOpen(event);
  };

  return (
    <section id="events" className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
      <SectionHead kicker="Dad Café & community events" title="Come as you are. Leave connected.">
        Every quarter, YWCA Lubbock hosts a themed <strong className="font-bold text-foreground">Dad Café</strong>: a
        relaxed meetup with free food, games and activities, and guided parenting conversation decks where dads
        connect without pressure. Between cafés, we host family nights and community gatherings for dads and their
        kids.
      </SectionHead>

      {status === "loading" ? (
        <EventsSkeleton />
      ) : (
        <>
          {featured && <FeaturedEvent event={featured} onViewFlyer={() => openFlyer(featured, "featured_event_card")} />}

          <div className="mt-12">
            <h3 className="font-cond text-2xl font-extrabold uppercase tracking-wide text-navy dark:text-foreground">
              Community event flyers
            </h3>
            <p className="mt-1 text-sm text-muted-foreground">Tap a flyer to zoom in. Swipe to see more.</p>

            <ul
              className="scroll-quiet -mx-4 mt-5 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-3 md:mx-0 md:grid md:grid-cols-3 md:overflow-visible md:px-0 md:pb-0"
              aria-label="Community event flyers"
            >
              {events.map((e) => (
                <FlyerCard key={e.id} event={e} onOpen={() => openFlyer(e, "flyer_showcase")} />
              ))}
            </ul>
          </div>
        </>
      )}

      {open && <Lightbox event={open} onClose={() => setOpen(null)} />}
    </section>
  );
}

function FeaturedEvent({ event, onViewFlyer }: { event: CommunityEvent; onViewFlyer: () => void }) {
  return (
    <article
      aria-labelledby="featured-event-title"
      className="overflow-hidden rounded-2xl border-b-4 border-orange bg-hero text-white shadow-lg"
    >
      <div className="grid gap-0 md:grid-cols-[1fr_17rem]">
        <div className="p-6 sm:p-8">
          <span className="inline-block rounded-full bg-orange px-3 py-1 font-cond text-sm font-extrabold uppercase tracking-widest text-navy">
            Featured upcoming event
          </span>
          <h3 id="featured-event-title" className="mt-4 font-display text-3xl font-black leading-tight sm:text-4xl">
            {event.title}
          </h3>
          {event.summary && <p className="mt-2 text-white/80">{event.summary}</p>}

          <dl className="mt-5 grid gap-3 text-base sm:grid-cols-2">
            <div className="flex items-start gap-2.5">
              <Calendar className="mt-0.5 shrink-0 text-gold" size={20} aria-hidden />
              <div>
                <dt className="sr-only">Date</dt>
                <dd className="font-bold">{event.dateLabel}</dd>
              </div>
            </div>
            {event.timeLabel && (
              <div className="flex items-start gap-2.5">
                <Clock className="mt-0.5 shrink-0 text-gold" size={20} aria-hidden />
                <div>
                  <dt className="sr-only">Time</dt>
                  <dd className="font-bold">{event.timeLabel}</dd>
                </div>
              </div>
            )}
            {event.location && (
              <div className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 shrink-0 text-gold" size={20} aria-hidden />
                <div>
                  <dt className="sr-only">Location</dt>
                  <dd className="font-bold">{event.location}</dd>
                </div>
              </div>
            )}
          </dl>

          {event.perks.length > 0 && (
            <ul className="mt-5 flex flex-wrap gap-2" aria-label="What's included">
              {event.perks.map((p) => (
                <li
                  key={p}
                  className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5 text-sm font-bold ring-1 ring-gold/50"
                >
                  <Check size={14} className="text-gold" aria-hidden /> {p}
                </li>
              ))}
            </ul>
          )}

          <div className="mt-7 flex flex-wrap gap-3">
            {event.registerUrl && (
              <a
                href={event.registerUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => telemetry.track("event_register_click", { event_id: event.id, source: "featured_event_card" })}
                className={btnPrimary}
              >
                Register Online <ExternalLink size={18} aria-hidden />
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            )}
            <button
              type="button"
              onClick={onViewFlyer}
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-white/40 px-5 py-2.5 font-cond text-lg font-bold uppercase tracking-wide text-white transition hover:bg-white/10"
            >
              <ZoomIn size={18} aria-hidden /> View Full Flyer
            </button>
          </div>
          {event.registerUrl && <p className="mt-3 text-sm text-white/70">Registration is required.</p>}
        </div>

        <button
          type="button"
          onClick={onViewFlyer}
          aria-label={`View full flyer for ${event.title}`}
          className="group relative hidden bg-navy/60 p-5 md:block"
        >
          <img
            src={event.flyerSrc}
            alt=""
            loading="lazy"
            className="mx-auto h-full max-h-96 w-auto rounded-lg object-contain shadow-xl ring-2 ring-gold/70 transition group-hover:scale-[1.02]"
          />
        </button>
      </div>
    </article>
  );
}

function FlyerCard({ event, onOpen }: { event: CommunityEvent; onOpen: () => void }) {
  const past = isPastEvent(event);
  return (
    <li className="w-[78%] shrink-0 snap-center sm:w-[55%] md:w-auto">
      <button
        type="button"
        onClick={onOpen}
        aria-label={`View flyer: ${event.title}${event.dateLabel ? `, ${event.dateLabel}` : ""}`}
        className="group flex h-full w-full flex-col overflow-hidden rounded-xl border border-border bg-card text-left transition hover:border-orange hover:shadow-lg"
      >
        <span className="relative block aspect-[3/4] overflow-hidden bg-muted">
          <img
            src={event.flyerSrc}
            alt=""
            loading="lazy"
            className={`h-full w-full object-cover object-top transition group-hover:scale-[1.03] ${past ? "opacity-90" : ""}`}
          />
          <span
            className={`absolute left-2 top-2 rounded-full px-2.5 py-1 font-cond text-xs font-extrabold uppercase tracking-widest shadow ${badgeClass(event.badge)}`}
          >
            {event.badge}
          </span>
          {past && (
            <span className="absolute right-2 top-2 rounded-full bg-navy/90 px-2.5 py-1 font-cond text-xs font-bold uppercase tracking-widest text-white">
              Past event
            </span>
          )}
          <span className="absolute bottom-2 right-2 inline-flex h-9 w-9 items-center justify-center rounded-full bg-navy/85 text-white opacity-90 group-hover:bg-orange group-hover:text-navy">
            <ZoomIn size={18} aria-hidden />
          </span>
        </span>
        <span className="block p-4">
          <span className="block font-display text-base font-black leading-snug">{event.title}</span>
          {(event.dateLabel || event.timeLabel) && (
            <span className="mt-1 block text-sm text-muted-foreground">
              {[event.dateLabel, event.timeLabel].filter(Boolean).join(" · ")}
            </span>
          )}
        </span>
      </button>
    </li>
  );
}

function EventsSkeleton() {
  return (
    <div className="animate-pulse space-y-6" aria-busy="true" aria-label="Loading events">
      <div className="h-64 rounded-2xl bg-muted" />
      <div className="grid gap-4 md:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <div key={i} className="aspect-[3/4] rounded-xl bg-muted" />
        ))}
      </div>
    </div>
  );
}
