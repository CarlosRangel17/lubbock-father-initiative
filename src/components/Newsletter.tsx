import { useId, useState, type FormEvent } from "react";
import { CheckCircle2, Loader2, Newspaper, Send } from "lucide-react";
import { contact } from "../data/content";
import { safeHttpUrl } from "../lib/sheets";
import { telemetry } from "../lib/telemetry";

const WEBHOOK_URL: string | undefined = import.meta.env.VITE_NEWSLETTER_WEBHOOK_URL?.trim() || undefined;
const ARCHIVE_URL = safeHttpUrl(import.meta.env.VITE_YWCA_NEWSLETTER_ARCHIVE_URL);

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

type Status = "idle" | "submitting" | "success" | "error" | "unconfigured";

export default function Newsletter() {
  const inputId = useId();
  const helpId = `${inputId}-help`;
  const errId = `${inputId}-err`;
  const [email, setEmail] = useState("");
  const [fieldError, setFieldError] = useState("");
  const [status, setStatus] = useState<Status>("idle");

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const value = email.trim();

    if (!EMAIL_RE.test(value) || value.length > 254) {
      setFieldError("Please enter a valid email address, like name@example.com.");
      telemetry.track("newsletter_subscribe_error", { source: "newsletter_banner", reason: "invalid_email" });
      return;
    }
    setFieldError("");

    // Honeypot: real people never fill this hidden field. Pretend success and drop it.
    if (String(form.get("company") ?? "") !== "") {
      setStatus("success");
      return;
    }

    if (!WEBHOOK_URL) {
      setStatus("unconfigured");
      telemetry.track("newsletter_subscribe_error", { source: "newsletter_banner", reason: "unconfigured" });
      return;
    }

    setStatus("submitting");
    try {
      // text/plain + no-cors keeps this a "simple" request, which Google Apps Script, Zapier and Make
      // webhooks accept without a CORS preflight. The response is opaque; network failures still throw.
      await fetch(WEBHOOK_URL, {
        method: "POST",
        mode: "no-cors",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify({ email: value, source: "newsletter_banner", submittedAt: new Date().toISOString() }),
        keepalive: true,
      });
      setStatus("success");
      telemetry.track("newsletter_subscribe", { source: "newsletter_banner", delivery: "webhook" });
    } catch {
      setStatus("error");
      telemetry.track("newsletter_subscribe_error", { source: "newsletter_banner", reason: "network" });
    }
  };

  return (
    <section id="updates" aria-labelledby="newsletter-title" className="border-t border-border bg-secondary/60 py-12 sm:py-14">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="grid gap-8 overflow-hidden rounded-2xl bg-hero p-6 text-white shadow-lg sm:p-10 lg:grid-cols-[1fr_1.1fr] lg:items-center">
          <div>
            <p className="inline-flex items-center gap-2 font-cond text-sm font-bold uppercase tracking-[0.2em] text-gold">
              <Newspaper size={18} aria-hidden /> Newsletter &amp; YWCA updates
            </p>
            <h2 id="newsletter-title" className="mt-2 font-display text-2xl font-black leading-tight sm:text-3xl">
              Stay in the loop.
            </h2>
            <p id={helpId} className="mt-2 text-white/85">
              Get upcoming Dad Café dates, cohort openings, and YWCA Lubbock holiday updates
            </p>
            {ARCHIVE_URL && (
              <a
                href={ARCHIVE_URL}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => telemetry.track("newsletter_archive_click", { source: "newsletter_banner" })}
                className="mt-4 inline-flex min-h-11 items-center rounded-lg border border-white/40 px-4 py-2 font-cond text-base font-bold uppercase tracking-wide text-white transition hover:bg-white/10"
              >
                View Recent YWCA Announcements
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            )}
          </div>

          <div aria-live="polite">
            {status === "success" ? (
              <div className="flex items-start gap-3 rounded-xl bg-white/10 p-5 ring-1 ring-gold/60" role="status">
                <CheckCircle2 className="mt-0.5 shrink-0 text-gold" aria-hidden />
                <div>
                  <p className="font-display text-xl font-black">You&apos;re on the list!</p>
                  <p className="mt-1 text-sm text-white/85">
                    Thanks for subscribing. We&apos;ll send Dad Café dates and cohort openings to {email.trim()}.
                  </p>
                </div>
              </div>
            ) : status === "unconfigured" ? (
              <div className="rounded-xl bg-white/10 p-5 ring-1 ring-gold/60" role="status">
                <p className="font-display text-xl font-black">Almost there</p>
                <p className="mt-1 text-sm text-white/85">
                  Online signup is not available just yet. Email Tyson and he will add you to the list.
                </p>
                <a
                  href={`mailto:${contact.email}?subject=${encodeURIComponent("Add me to the YWCA Fatherhood updates list")}&body=${encodeURIComponent(`Please add ${email.trim()} to the list.`)}`}
                  onClick={() => telemetry.track("contact_click", { method: "email", source: "newsletter_fallback" })}
                  className="mt-3 inline-flex min-h-11 items-center rounded-lg bg-orange px-4 py-2 font-cond text-base font-bold uppercase tracking-wide text-navy hover:brightness-110"
                >
                  Email Tyson
                </a>
              </div>
            ) : (
              <form onSubmit={onSubmit} noValidate>
                <label htmlFor={inputId} className="block font-cond text-base font-bold uppercase tracking-wide text-white">
                  Email address
                </label>
                <div className="mt-2 flex flex-col gap-3 sm:flex-row">
                  <input
                    id={inputId}
                    name="email"
                    type="email"
                    inputMode="email"
                    autoComplete="email"
                    required
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (fieldError) setFieldError("");
                      if (status === "error") setStatus("idle");
                    }}
                    placeholder="you@example.com"
                    aria-invalid={fieldError ? true : undefined}
                    aria-describedby={`${helpId}${fieldError ? ` ${errId}` : ""}`}
                    className="min-h-12 w-full min-w-0 flex-1 rounded-lg border-2 border-transparent bg-white px-4 text-base text-navy placeholder:text-slate-500 focus:border-gold aria-[invalid=true]:border-coral"
                  />
                  {/* Honeypot for bots; hidden from people and assistive tech */}
                  <input name="company" type="text" tabIndex={-1} autoComplete="off" aria-hidden className="hidden" />
                  <button
                    type="submit"
                    disabled={status === "submitting"}
                    className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-orange px-6 font-cond text-lg font-bold uppercase tracking-wide text-navy transition hover:brightness-110 active:translate-y-px disabled:opacity-70"
                  >
                    {status === "submitting" ? <Loader2 className="animate-spin" size={18} aria-hidden /> : <Send size={18} aria-hidden />}
                    Subscribe
                  </button>
                </div>
                {fieldError && (
                  <p id={errId} role="alert" className="mt-2 text-sm font-semibold text-gold">
                    {fieldError}
                  </p>
                )}
                {status === "error" && (
                  <p role="alert" className="mt-2 text-sm font-semibold text-gold">
                    We couldn&apos;t reach the signup service. Check your connection and try again.
                  </p>
                )}
                <p className="mt-3 text-xs text-white/70">No spam. Unsubscribe any time.</p>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
