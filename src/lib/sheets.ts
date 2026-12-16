import { useEffect, useState } from "react";

/**
 * Minimal RFC 4180 CSV parser (quoted fields, escaped quotes, CRLF/LF, newlines inside quotes, BOM).
 * Returns rows of raw string cells; blank lines are dropped.
 */
export function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let inQuotes = false;
  const src = text.charCodeAt(0) === 0xfeff ? text.slice(1) : text;

  const endCell = () => {
    row.push(cell);
    cell = "";
  };
  const endRow = () => {
    endCell();
    if (row.some((c) => c.trim() !== "")) rows.push(row);
    row = [];
  };

  for (let i = 0; i < src.length; i++) {
    const ch = src[i];
    if (inQuotes) {
      if (ch === '"') {
        if (src[i + 1] === '"') {
          cell += '"';
          i++;
        } else inQuotes = false;
      } else cell += ch;
    } else if (ch === '"') inQuotes = true;
    else if (ch === ",") endCell();
    else if (ch === "\n") endRow();
    else if (ch === "\r") {
      if (src[i + 1] === "\n") i++;
      endRow();
    } else cell += ch;
  }
  if (cell !== "" || row.length > 0) endRow();
  return rows;
}

const normalizeHeader = (h: string) =>
  h
    .trim()
    .toLowerCase()
    .replace(/[\s-]+/g, "_");

/** Turns CSV text into header-keyed records. Header names are lowercased with spaces -> underscores. */
export function parseCsvRecords(text: string): Record<string, string>[] {
  const [header, ...body] = parseCsv(text);
  if (!header) return [];
  const keys = header.map(normalizeHeader);
  return body.map((cells) => {
    const rec: Record<string, string> = {};
    keys.forEach((k, i) => {
      if (k) rec[k] = (cells[i] ?? "").trim();
    });
    return rec;
  });
}

const TRUTHY = new Set(["true", "yes", "y", "1", "x", "checked", "✓", "✔"]);
export const parseBool = (v: string | undefined) => TRUTHY.has((v ?? "").trim().toLowerCase());

/** Only http(s) absolute URLs. Anything else (javascript:, data:, garbage) is rejected. */
export function safeHttpUrl(v: string | undefined): string | undefined {
  if (!v) return undefined;
  try {
    const u = new URL(v.trim());
    return u.protocol === "https:" || u.protocol === "http:" ? u.toString() : undefined;
  } catch {
    return undefined;
  }
}

/** http(s) URL or same-site absolute path such as /images/events/flyer.png. */
export function safeAssetUrl(v: string | undefined): string | undefined {
  const t = v?.trim();
  if (!t) return undefined;
  if (t.startsWith("/") && !t.startsWith("//")) return t;
  return safeHttpUrl(t);
}

export type SheetStatus = "idle" | "loading" | "live" | "fallback";

/**
 * Fetches a published Google Sheets CSV and maps each record with `map` (return null to skip a row).
 * - No URL configured -> status "idle" (callers show built-in data).
 * - Fetch/parse failure or zero valid rows -> status "fallback".
 * - At least one valid row -> status "live".
 * `map` must be a stable reference (module-level function).
 */
export function useSheetRows<T>(url: string | undefined, map: (rec: Record<string, string>) => T | null) {
  const target = url?.trim() || undefined;
  const [state, setState] = useState<{ status: SheetStatus; rows: T[] }>({
    status: target ? "loading" : "idle",
    rows: [],
  });

  useEffect(() => {
    if (!target) {
      setState({ status: "idle", rows: [] });
      return;
    }
    const ctrl = new AbortController();
    setState({ status: "loading", rows: [] });
    (async () => {
      try {
        const res = await fetch(target, { signal: ctrl.signal, headers: { Accept: "text/csv,text/plain,*/*" } });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const rows = parseCsvRecords(await res.text())
          .map(map)
          .filter((r): r is T => r !== null);
        setState(rows.length ? { status: "live", rows } : { status: "fallback", rows: [] });
      } catch (err) {
        if ((err as Error)?.name === "AbortError") return;
        if (import.meta.env.DEV) console.warn("[sheets] CSV load failed; using built-in data", err);
        setState({ status: "fallback", rows: [] });
      }
    })();
    return () => ctrl.abort();
  }, [target, map]);

  return state;
}
