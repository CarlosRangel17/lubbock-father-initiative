import { useEffect, useRef, useState } from "react";
import { ExternalLink, Loader2 } from "lucide-react";
import { telemetry, type IntakeTab } from "../../lib/telemetry";
import { btnGhost } from "../ui";

/** Always renders the embeddable variant: appends `embedded=true` unless already present. */
export function toEmbedUrl(url: string): string | null {
  try {
    const u = new URL(url.trim());
    if (u.protocol !== "https:" && u.protocol !== "http:") return null;
    if (!u.searchParams.has("embedded")) u.searchParams.set("embedded", "true");
    return u.toString();
  } catch {
    return null;
  }
}

type Props = {
  /** Raw env value (may be undefined/blank when not configured). */
  url: string | undefined;
  envName: string;
  path: IntakeTab;
  title: string;
};

export default function GoogleFormEmbed({ url, envName, path, title }: Props) {
  const embedUrl = url ? toEmbedUrl(url) : null;
  const [loaded, setLoaded] = useState(false);
  const [slow, setSlow] = useState(false);
  const started = useRef(false);

  useEffect(() => {
    if (!embedUrl) {
      telemetry.track("intake_config_error", {
        code: url ? `invalid_${envName.toLowerCase()}` : `missing_${envName.toLowerCase()}`,
        source: "intake_portal",
      });
      return;
    }
    if (!started.current) {
      started.current = true;
      telemetry.track("intake_form_start", { path, source: "intake_portal" });
    }
    const t = setTimeout(() => setSlow(true), 8000);
    return () => clearTimeout(t);
  }, [embedUrl, url, envName, path]);

  if (!embedUrl) {
    return (
      <div className="rounded-xl border border-dashed border-border bg-card p-8 text-center" role="status">
        <p className="font-display text-xl font-black">This form is not connected yet</p>
        <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
          Set <code className="rounded bg-muted px-1.5 py-0.5">{envName}</code> to the form&apos;s share link and it
          will appear here.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-xl border border-border bg-card">
      <div className="relative h-[80vh] min-h-[560px]">
        {!loaded && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 text-muted-foreground" role="status">
            <Loader2 className="animate-spin" aria-hidden />
            <p className="text-sm">Loading form...</p>
          </div>
        )}
        <iframe
          title={title}
          src={embedUrl}
          loading="lazy"
          onLoad={() => setLoaded(true)}
          referrerPolicy="strict-origin-when-cross-origin"
          className={`h-full w-full border-0 bg-white transition-opacity ${loaded ? "opacity-100" : "opacity-0"}`}
        >
          Loading…
        </iframe>
      </div>
      {(slow || loaded) && (
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border p-3 text-sm">
          <span className="text-muted-foreground">Trouble viewing the form on your phone?</span>
          <a
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => telemetry.track("intake_form_new_tab", { path, source: "intake_portal" })}
            className={`${btnGhost} !min-h-10 !py-1.5 !text-base`}
          >
            Open Form in New Tab <ExternalLink size={16} aria-hidden />
          </a>
        </div>
      )}
    </div>
  );
}
