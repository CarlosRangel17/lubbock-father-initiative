import { Mail, Phone } from "lucide-react";
import { contact } from "../data/content";
import { telemetry } from "../lib/telemetry";
import { btnPrimary } from "./ui";

export default function FacilitatorSpotlight() {
  return (
    <section id="facilitator" className="mx-auto max-w-6xl px-4 py-16 sm:px-6" aria-labelledby="facilitator-name">
      <p className="font-cond text-sm font-bold uppercase tracking-[0.2em] text-orange">Meet your facilitator</p>
      <article className="mt-4 overflow-hidden rounded-2xl border border-border border-t-4 border-t-orange bg-card shadow-sm">
        <div className="grid items-center gap-8 p-6 sm:p-10 md:grid-cols-[auto_1fr]">
          <div className="mx-auto md:mx-0">
            {/* Gold-to-orange accent ring around a circular headshot */}
            <div className="rounded-full bg-gradient-to-br from-gold via-orange to-orange p-1.5 shadow-lg">
              <div className="rounded-full bg-card p-1">
                <img
                  src="/images/tyson-bethany.png"
                  alt={`Portrait of ${contact.name}, smiling with arms crossed`}
                  width={400}
                  height={400}
                  loading="lazy"
                  className="h-44 w-44 rounded-full object-cover sm:h-52 sm:w-52"
                />
              </div>
            </div>
          </div>

          <div className="text-center md:text-left">
            <h2 id="facilitator-name" className="font-display text-3xl font-black leading-tight text-navy dark:text-foreground sm:text-4xl">
              {contact.name}
            </h2>
            <p className="mt-1 font-cond text-lg font-bold uppercase tracking-wide text-orange">
              {contact.role}, YWCA Lubbock
            </p>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted-foreground">
              Tyson leads the 12-week <strong className="font-bold text-foreground">24/7 Dad</strong> curriculum,
              hosts our quarterly <strong className="font-bold text-foreground">Dad Café</strong> meetups, and
              coordinates family support so dads and their families get connected to the help they need. Reach out
              any time with questions, or to talk through which session fits your week.
            </p>

            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap md:justify-start">
              <a
                href={`mailto:${contact.email}`}
                onClick={() => telemetry.track("contact_click", { method: "email", source: "facilitator_spotlight" })}
                className={`${btnPrimary} w-full sm:w-auto`}
                aria-label={`Email Tyson at ${contact.email}`}
              >
                <Mail size={20} aria-hidden />
                <span className="flex flex-col items-start leading-tight">
                  <span>Email Tyson</span>
                  <span className="font-sans text-xs font-bold normal-case tracking-normal">{contact.email}</span>
                </span>
              </a>
              <a
                href={contact.phoneHref}
                onClick={() => telemetry.track("contact_click", { method: "phone", source: "facilitator_spotlight" })}
                className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-navy px-5 py-2.5 font-cond text-lg font-bold uppercase tracking-wide text-white ring-2 ring-gold transition hover:brightness-125 active:translate-y-px dark:bg-gold dark:text-navy dark:ring-orange sm:w-auto"
                aria-label={`Call or text Tyson at ${contact.phoneDisplay}`}
              >
                <Phone size={20} aria-hidden />
                <span className="flex flex-col items-start leading-tight">
                  <span>Call or Text Tyson</span>
                  <span className="font-sans text-xs font-bold normal-case tracking-normal">{contact.phoneDisplay}</span>
                </span>
              </a>
            </div>
          </div>
        </div>
      </article>
    </section>
  );
}
