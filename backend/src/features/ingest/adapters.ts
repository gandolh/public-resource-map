import {
  publisherForUrl,
  type SOURCES,
  type SourceEntry,
  type SourceMechanism,
  type SourceRegistry,
} from "@public-resource-map/shared";
import { parseIcal, type IcalRow } from "./ical.js";

type PublisherId = Extract<(typeof SOURCES)[number], { kind: "event-publisher" }>["id"];

export type AdapterRow = IcalRow;

export interface AdapterContext {
  source: { id: string; name: string; url: string | null; city: string | null };
  fetchText: (url: string) => Promise<string>;
}

export interface SourceAdapter {
  mechanism: SourceMechanism;
  sources: readonly [PublisherId, ...PublisherId[]];
  read(ctx: AdapterContext): Promise<AdapterRow[]>;
}

export const icalAdapter: SourceAdapter = {
  mechanism: "ical",
  sources: ["filarmonica-banatul", "teatrul-national-timisoara"],
  async read({ source, fetchText }) {
    if (!source.url) throw new Error(`${source.name} has no feed URL`);
    return parseIcal(await fetchText(source.url));
  },
};

export type AdapterRegistry = Record<string, SourceAdapter>;

export const builtInAdapters: AdapterRegistry = { ical: icalAdapter };

export function adapterFor(adapterKey: string, registry: AdapterRegistry): SourceAdapter | null {
  return registry[adapterKey.split(":")[0]] ?? null;
}

export function publisherOfRow(
  row: { adapterKey: string; url: string | null },
  adapters: AdapterRegistry,
  registry: SourceRegistry,
): SourceEntry | undefined {
  const adapter = adapterFor(row.adapterKey, adapters);
  const publisher = publisherForUrl(row.url, registry);
  if (!adapter || !publisher) return undefined;
  return (adapter.sources as readonly string[]).includes(publisher.id) ? publisher : undefined;
}

export const textFetcher =
  (userAgent: string) =>
  async (url: string): Promise<string> => {
    const res = await fetch(url, {
      headers: { "user-agent": userAgent, accept: "text/calendar, text/plain;q=0.9, */*;q=0.1" },
      signal: AbortSignal.timeout(15_000),
    });
    if (!res.ok) throw new Error(`${url} answered ${res.status}`);
    return res.text();
  };
