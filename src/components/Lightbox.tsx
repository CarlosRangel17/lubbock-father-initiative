import { useEffect, useRef } from "react";
import { ExternalLink, X } from "lucide-react";
import { isPastEvent, type CommunityEvent } from "../data/events";
import { telemetry } from "../lib/telemetry";
import { btnPrimary } from "./ui";

type Props = { event: CommunityEvent; onClose: () => void };

/**
 * Flyer lightbox built on the native <dialog>: modal focus trapping, Esc to close,
 * inert background, and focus restoration come from the platform.
 */
export default function Lightbox({ event, onClose }: Props) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (dialog && !dialog.open) dialog.showModal();
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, []);

  return (
    <dialog
      ref={ref}
      aria-labelledby="lightbox-title"
      onClose={onClose}
      // Clicks on the backdrop (the dialog element itself, outside its content box) dismiss.
      onClick={(e) => {
        if (e.target === e.currentTarget) ref.current?.close();
      }}
      className="m-auto max-h-[96dvh] w-[min(96vw,44rem)] overflow-hidden rounded-2xl border border-border bg-card p-0 text-card-foreground shadow-2xl backdrop:bg-navy/80 backdrop:backdrop-blur-sm"
    >
      <div className="flex items-start justify-between gap-3 border-b border-border px-4 py-3 sm:px-5">
        <div className="min-w-0">
          <p className="font-cond text-xs font-bold uppercase tracking-[0.2em] text-orange">{event.badge}</p>
          <h3 id="lightbox-title" className="font-display text-lg font-black leading-snug sm:text-xl">
            {event.title}
          </h3>
          {event.dateLabel && <p className="text-sm text-muted-foreground">{event.dateLabel}</p>}
        </div>
        <button
          type="button"
          onClick={() => ref.current?.close()}
          aria-label="Close flyer"
          className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-border hover:border-active hover:text-active"
          autoFocus
        >
          <X size={20} aria-hidden />
        </button>
      </div>
      <div className="max-h-[calc(96dvh-11rem)] overflow-auto bg-muted p-3 sm:p-4">
        <img src={event.flyerSrc} alt={event.flyerAlt} className="mx-auto h-auto max-h-[70dvh] w-auto max-w-full rounded-lg object-contain shadow" />
      </div>
      {event.registerUrl && !isPastEvent(event) && (
        <div className="flex flex-wrap items-center justify-end gap-3 border-t border-border px-4 py-3 sm:px-5">
          <a
            href={event.registerUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => telemetry.track("event_register_click", { event_id: event.id, source: "flyer_lightbox" })}
            className={`${btnPrimary} !min-h-10 !py-1.5`}
          >
            Register Online <ExternalLink size={16} aria-hidden />
          </a>
        </div>
      )}
    </dialog>
  );
}
