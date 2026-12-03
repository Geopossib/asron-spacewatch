import { cache } from "react";
import { XMLParser } from "fast-xml-parser";
import type { Article, RadarItem, RadarResult } from "@/types";
import { classify, isAfrica } from "./classify";
import { FEEDS, SNAPI_PAGES, UA } from "./sources";
import { getStore } from "./store";

/* eslint-disable @typescript-eslint/no-explicit-any */
const xp = new XMLParser({ ignoreAttributes: false, attributeNamePrefix: "@_" });
const arr = (v: any): any[] => (v == null ? [] : Array.isArray(v) ? v : [v]);
const text = (v: any): string => (v == null ? "" : typeof v === "object" ? String(v["#text"] ?? "") : String(v));
const strip = (h: string) => h.replace(/<[^>]+>/g, " ").replace(/&nbsp;|&#160;/g, " ").replace(/\s+/g, " ").trim();
const urlKey = (u: string) => u.toLowerCase().replace(/^https?:\/\/(www\.)?/, "").split(/[?#]/)[0].replace(/\/$/, "");

function build(source: string, title: string, url: string, summary: string, date: string, image: string | null): RadarItem | null {
  title = strip(title);
  if (!title || !/^https?:/.test(url)) return null;
  const d = new Date(date);
  const blob = `${title} ${summary}`;
  return {
    id: urlKey(url), title, url, source, image,
    summary: strip(summary).slice(0, 220), // headline + short excerpt + link only, never full text
    publishedAt: isNaN(+d) ? new Date().toISOString() : d.toISOString(),
    category: classify(blob), africa: isAfrica(blob),
  };
}

export function parseFeed(xml: string, source: string): RadarItem[] {
  const doc = xp.parse(xml);
  const entries = doc?.rss?.channel ? arr(doc.rss.channel.item) : arr(doc?.feed?.entry);
  return entries.flatMap((e) => {
    const links = arr(e.link);
    const url = typeof links[0] === "string" ? links[0] : (links.find((l) => l["@_rel"] === "alternate") ?? links[0])?.["@_href"] ?? "";
    const img = e.enclosure?.["@_url"] ?? arr(e["media:content"])[0]?.["@_url"] ?? e["media:thumbnail"]?.["@_url"] ?? null;
    const item = build(source, text(e.title), url, text(e.description ?? e.summary ?? e["content:encoded"] ?? e.content),
      text(e.pubDate ?? e.published ?? e.updated ?? e["dc:date"]), img);
    return item ? [item] : [];
  });
}

async function get(url: string) {
  const res = await fetch(url, { headers: { "User-Agent": UA }, next: { revalidate: 3600 }, signal: AbortSignal.timeout(8000) });
  if (!res.ok) throw new Error(String(res.status));
  return res;
}

export async function fetchLive(): Promise<RadarResult> {
  const feedJobs = FEEDS.map(async (f) => ({ name: f.name, items: parseFeed(await (await get(f.url)).text(), f.name) }));
  const snapiJobs = Array.from({ length: SNAPI_PAGES }, async (_, i) => {
    const res = await get(`https://api.spaceflightnewsapi.net/v4/articles/?limit=100&offset=${i * 100}`);
    const { results } = (await res.json()) as { results: Article[] };
    return results.flatMap((a) => { const it = build(a.news_site, a.title, a.url, a.summary, a.published_at, a.image_url); return it ? [it] : []; });
  });

  const [feeds, snapi] = await Promise.all([Promise.allSettled(feedJobs), Promise.allSettled(snapiJobs)]);
  const sources: RadarResult["sources"] = [];
  const all: RadarItem[] = [];
  feeds.forEach((r, i) => {
    const ok = r.status === "fulfilled";
    sources.push({ name: FEEDS[i].name, ok, count: ok ? r.value.items.length : 0 });
    if (ok) all.push(...r.value.items);
  });
  const snapiItems = snapi.flatMap((r) => (r.status === "fulfilled" ? r.value : []));
  sources.push({ name: "Spaceflight News API", ok: snapiItems.length > 0, count: snapiItems.length });
  all.push(...snapiItems);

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
