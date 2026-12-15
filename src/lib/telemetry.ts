export type IntakeTab = "cohort_interest" | "family_support";

/** Every interactive event carries a `source` tag identifying the UI surface that fired it. */
export type TelemetryEvents = {
  // Intake portal
  intake_tab_switch: { tab: IntakeTab; source: "intake_portal" };
  intake_form_start: { path: IntakeTab; source: "intake_portal" };
  intake_form_new_tab: { path: IntakeTab; source: "intake_portal" };
  intake_config_error: { code: string; source: "intake_portal" };
  intake_cta_click: { slot_id: string; intent: "enroll" | "refer"; source: "schedule_matrix" };
  // Contact buttons
  contact_click: { method: "email" | "phone"; source: "facilitator_spotlight" | "footer" | "newsletter_fallback" | "schedule_referral" };
  // Events hub
  event_register_click: { event_id: string; source: "featured_event_card" | "flyer_lightbox" };
  flyer_lightbox_open: { event_id: string; source: "featured_event_card" | "flyer_showcase" };
  // Newsletter
  newsletter_subscribe: { source: "newsletter_banner"; delivery: "webhook" };
  newsletter_subscribe_error: { source: "newsletter_banner"; reason: "invalid_email" | "network" | "unconfigured" };
  newsletter_archive_click: { source: "newsletter_banner" };
  // Existing
  zoom_link_clicked: { group_id: string };
  resource_flyer_download: { resource_id: string };
};

export interface TelemetryService {
  track<K extends keyof TelemetryEvents>(name: K, params: TelemetryEvents[K]): void;
}

type Pending = { name: string; params: Record<string, unknown> };
type LogFn = (name: string, params?: Record<string, unknown>) => void;

const env = import.meta.env;
const config = {
  apiKey: env.VITE_FIREBASE_API_KEY,
  authDomain: env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: env.VITE_FIREBASE_PROJECT_ID,
  appId: env.VITE_FIREBASE_APP_ID,
  measurementId: env.VITE_FIREBASE_MEASUREMENT_ID,
};
const isConfigured = Boolean(config.apiKey && config.projectId && config.appId);

let sink: LogFn | null = null;
let booting: Promise<void> | null = null;
const buffer: Pending[] = [];

// Firebase is loaded lazily so it never blocks first paint or breaks the app when unconfigured.
function boot() {
  if (booting) return booting;
  booting = (async () => {
    if (!isConfigured) {
      console.warn("[telemetry] Firebase env vars missing; events are logged locally only.");
      return;
    }
    try {
      const [{ initializeApp }, analytics] = await Promise.all([
        import("firebase/app"),
        import("firebase/analytics"),
      ]);
      if (!(await analytics.isSupported())) return;
      const instance = analytics.getAnalytics(initializeApp(config));
      sink = (name, params) => analytics.logEvent(instance, name, params);
      buffer.splice(0).forEach((e) => sink?.(e.name, e.params));
    } catch (err) {
      console.warn("[telemetry] Firebase failed to initialise", err);
    }
  })();
  return booting;
}

export const telemetry: TelemetryService = {
  track(name, params) {
    const payload = params as Record<string, unknown>;
    if (env.DEV) console.debug("[telemetry]", name, payload);
    if (sink) sink(name, payload);
    else {
      buffer.push({ name, params: payload });
      if (buffer.length > 50) buffer.shift();
      void boot();
    }
  },
};

export const telemetryConfigured = isConfigured;
