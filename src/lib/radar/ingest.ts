import { cache } from "react";
import { XMLParser } from "fast-xml-parser";
import type { Article, RadarCategory, RadarItem, RadarResult } from "@/types";
import { classify, isAfrica } from "./classify";
import { FEEDS, SNAPI_PAGES, UA } from "./sources";
import { JOB_SOURCES } from "./jobs";
import { getStore } from "./store";

/* eslint-disable @typescript-eslint/no-explicit-any */
const xp = new XMLParser({ ignoreAttributes: false, attributeNamePrefix: "@_" });
const arr = (v: any): any[] => (v == null ? [] : Array.isArray(v) ? v : [v]);
const text = (v: any): string => (v == null ? "" : typeof v === "object" ? String(v["#text"] ?? "") : String(v));
const strip = (h: string) => h.replace(/<[^>]+>/g, " ").replace(/&nbsp;|&#160;/g, " ").replace(/\s+/g, " ").trim();
const urlKey = (u: string) => u.toLowerCase().replace(/^https?:\/\/(www\.)?/, "").split(/[?#]/)[0].replace(/\/$/, "");

type Opts = { only?: RegExp; fallback?: RadarCategory };
function build(source: string, title: string, url: string, summary: string, date: string, image: string | null, o: Opts = {}): RadarItem | null {
  title = strip(title);
  if (!title || !/^https?:/.test(url)) return null;
  const d = new Date(date);
  const blob = `${title} ${summary}`;
  if (o.only && !o.only.test(blob)) return null;
  let category = classify(blob);
  if (category === "News" && o.fallback) category = o.fallback;
  return {
    id: urlKey(url), title, url, source, image,
    summary: strip(summary).slice(0, 220), // headline + short excerpt + link only, never full text
    publishedAt: isNaN(+d) ? new Date().toISOString() : d.toISOString(),
    category, africa: isAfrica(blob),
  };
}

export function parseFeed(xml: string, source: string, o: Opts = {}): RadarItem[] {
  const doc = xp.parse(xml);
  const entries = doc?.rss?.channel ? arr(doc.rss.channel.item) : arr(doc?.feed?.entry);
  return entries.flatMap((e) => {
    const links = arr(e.link);
    const url = typeof links[0] === "string" ? links[0] : (links.find((l) => l["@_rel"] === "alternate") ?? links[0])?.["@_href"] ?? "";
    const img = e.enclosure?.["@_url"] ?? arr(e["media:content"])[0]?.["@_url"] ?? e["media:thumbnail"]?.["@_url"] ?? null;
    const item = build(source, text(e.title), url, text(e.description ?? e.summary ?? e["content:encoded"] ?? e.content),
      text(e.pubDate ?? e.published ?? e.updated ?? e["dc:date"]), img, o);
    return item ? [item] : [];
  });
}

async function get(url: string) {
  const res = await fetch(url, { headers: { "User-Agent": UA }, next: { revalidate: 3600 }, signal: AbortSignal.timeout(8000) });
  if (!res.ok) throw new Error(String(res.status));
  return res;
}

export async function fetchLive(): Promise<RadarResult> {
  const sources: RadarResult["sources"] = [];
  const all: RadarItem[] = [];
  const collect = (names: string[], res: PromiseSettledResult<RadarItem[]>[]) =>
    res.forEach((r, i) => {
      const ok = r.status === "fulfilled";
      sources.push({ name: names[i], ok, count: ok ? r.value.length : 0 });
      if (ok) all.push(...r.value);
    });

  const feeds = Promise.allSettled(FEEDS.map(async (f) => parseFeed(await (await get(f.url)).text(), f.name, f)));
  const on = JOB_SOURCES.filter((s) => s.enabled);
  const jobs = Promise.allSettled(on.map((s) => s.run()));
  const snapi = Promise.allSettled(Array.from({ length: SNAPI_PAGES }, async (_, i) => {
    const { results } = (await (await get(`https://api.spaceflightnewsapi.net/v4/articles/?limit=100&offset=${i * 100}`)).json()) as { results: Article[] };
    return results.flatMap((a) => { const it = build(a.news_site, a.title, a.url, a.summary, a.published_at, a.image_url); return it ? [it] : []; });
  }));

  const [f, j, n] = await Promise.all([feeds, jobs, snapi]);
  collect(FEEDS.map((x) => x.name), f);
  collect(on.map((s) => s.name), j);
  JOB_SOURCES.filter((s) => !s.enabled).forEach((s) => sources.push({ name: s.name, ok: false, count: 0, note: s.note }));
  const nItems = n.flatMap((r) => (r.status === "fulfilled" ? r.value : []));
  sources.push({ name: "Spaceflight News API", ok: nItems.length > 0, count: nItems.length });
  all.push(...nItems);

  const seen = new Map<string, RadarItem>();
  for (const it of all) {
    const tk = it.title.toLowerCase().replace(/\W+/g, "");
    if (!seen.has(it.id) && !seen.has(tk)) { seen.set(it.id, it); seen.set(tk, it); }
  }
  const items = [...new Set(seen.values())].sort((a, b) => +new Date(b.publishedAt) - +new Date(a.publishedAt));
  return { items, sources, error: items.length ? null : "unavailable", fetchedAt: new Date().toISOString() };
}

/** Live results merged with the saved archive. Live items win on conflicts. */
export const getRadar = cache(async (): Promise<RadarResult> => {
  const store = getStore();
  const [live, stored] = await Promise.all([fetchLive(), store ? store.load().catch(() => []) : Promise.resolve([] as RadarItem[])]);
  const m = new Map(stored.map((i) => [i.id, i]));
  for (const i of live.items) m.set(i.id, i);
  const items = [...m.values()].sort((a, b) => +new Date(b.publishedAt) - +new Date(a.publishedAt));
  const sources = store ? [...live.sources, { name: "Saved archive", ok: true, count: stored.length }] : live.sources;
  return { ...live, items, sources, error: items.length ? null : live.error };
});
