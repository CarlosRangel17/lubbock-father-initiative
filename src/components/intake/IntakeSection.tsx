import { useRef, type KeyboardEvent } from "react";
import { telemetry, type IntakeTab } from "../../lib/telemetry";
import { SectionHead } from "../ui";
import GoogleFormEmbed from "./GoogleFormEmbed";

const COHORT_URL: string | undefined = import.meta.env.VITE_GOOGLE_FORM_URL;
const FAMILY_SUPPORT_URL: string | undefined = import.meta.env.VITE_FAMILY_SUPPORT_FORM_URL;

const TABS: { id: IntakeTab; label: string }[] = [
  { id: "cohort_interest", label: "Step 1: Join a 12-Week Cohort" },
  { id: "family_support", label: "Step 2: Family Support Services Enrollment" },
];

type Props = {
  tab: IntakeTab;
  onTabChange: (tab: IntakeTab) => void;
  /** Human-readable session the visitor picked in the schedule (shown as a reminder). */
  pickedSession?: string;
};

export default function IntakeSection({ tab, onTabChange, pickedSession }: Props) {
  const refs = useRef<Record<IntakeTab, HTMLButtonElement | null>>({ cohort_interest: null, family_support: null });

  const select = (next: IntakeTab, focus = false) => {
    if (next !== tab) {
      telemetry.track("intake_tab_switch", { tab: next, source: "intake_portal" });
      onTabChange(next);
    }
    if (focus) refs.current[next]?.focus();
  };

  // WAI-ARIA tabs: arrow keys move between tabs, Home/End jump to the ends.
  const onKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
    const i = TABS.findIndex((t) => t.id === tab);
    const keys: Record<string, number> = {
      ArrowRight: (i + 1) % TABS.length,
      ArrowLeft: (i - 1 + TABS.length) % TABS.length,
      Home: 0,
      End: TABS.length - 1,
    };
    if (e.key in keys) {
      e.preventDefault();
      select(TABS[keys[e.key]].id, true);
    }
  };

  return (
    <section id="intake" className="bg-secondary/60 py-16">
      <div className="mx-auto max-w-3xl px-4 sm:px-6">
        <SectionHead kicker="Join a cohort" title="Two simple steps to get started.">
          It is free. Start with your cohort interest form, then complete family support enrollment.
        </SectionHead>

        {pickedSession && (
          <p className="mb-4 rounded-lg border border-orange/40 bg-orange/10 px-4 py-2 text-sm font-semibold">
            Your pick: <span className="font-bold">{pickedSession}</span>. Select it on the form below.
          </p>
        )}

        <div
          role="tablist"
          aria-label="Intake steps"
          className="mb-5 grid gap-1.5 rounded-xl border border-border bg-card p-1.5 sm:grid-cols-2"
        >
          {TABS.map((t) => {
            const active = t.id === tab;
            return (
              <button
                key={t.id}
                ref={(el) => {
                  refs.current[t.id] = el;
                }}
                role="tab"
                id={`intake-tab-${t.id}`}
                aria-selected={active}
                aria-controls={`intake-panel-${t.id}`}
                tabIndex={active ? 0 : -1}
                onClick={() => select(t.id)}
                onKeyDown={onKeyDown}
                className={`min-h-12 rounded-lg px-4 py-2.5 text-left font-cond text-lg font-bold uppercase leading-tight tracking-wide transition ${
                  active
                    ? "bg-navy text-white shadow dark:bg-gold dark:text-navy"
                    : "text-muted-foreground hover:bg-secondary hover:text-foreground"
                }`}
              >
                {t.label}
              </button>
            );
          })}
        </div>

        {tab === "cohort_interest" ? (
          <div role="tabpanel" id="intake-panel-cohort_interest" aria-labelledby="intake-tab-cohort_interest">
            <GoogleFormEmbed
              key="cohort_interest"
              url={COHORT_URL}
              envName="VITE_GOOGLE_FORM_URL"
              path="cohort_interest"
              title="Join a 12-Week Cohort: quick interest form"
            />
          </div>
        ) : (
          <div role="tabpanel" id="intake-panel-family_support" aria-labelledby="intake-tab-family_support">
            <p className="mb-3 rounded-lg border-l-4 border-orange bg-card px-4 py-3 text-sm leading-relaxed">
              Already joining a cohort or meeting with Tyson? Complete your enrollment &amp; survey packet below (click
              &lsquo;Next&rsquo; if prompted past the staff checklist).
            </p>
            <GoogleFormEmbed
              key="family_support"
              url={FAMILY_SUPPORT_URL}
              envName="VITE_FAMILY_SUPPORT_FORM_URL"
              path="family_support"
              title="Family Support Services enrollment and Protective Factors Survey"
            />
          </div>
        )}
      </div>
    </section>
  );
}
