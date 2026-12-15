/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Quick-interest Google Form (Step 1: Join a 12-Week Cohort). */
  readonly VITE_GOOGLE_FORM_URL?: string;
  /** Family Support Services enrollment + Protective Factors Survey Google Form (Step 2). */
  readonly VITE_FAMILY_SUPPORT_FORM_URL?: string;
  /** Published-to-web CSV of testimonials (quote, author, role_or_week, featured). */
  readonly VITE_TESTIMONIALS_CSV_URL?: string;
  /** Published-to-web CSV of community events; overrides the built-in event list. */
  readonly VITE_EVENTS_CSV_URL?: string;
  /** POST endpoint that receives newsletter signups. */
  readonly VITE_NEWSLETTER_WEBHOOK_URL?: string;
  /** Public archive of recent YWCA Lubbock announcements/newsletters. */
  readonly VITE_YWCA_NEWSLETTER_ARCHIVE_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
