import { promises as fs } from "fs";
import path from "path";
import type { RadarItem } from "@/types";

export interface RadarStore { load(): Promise<RadarItem[]>; save(items: RadarItem[]): Promise<void> }

const KEEP = 5000;
const MAX_AGE_MS = 180 * 86400_000;
const newest = (a: RadarItem, b: RadarItem) => +new Date(b.publishedAt) - +new Date(a.publishedAt);
export function mergeItems(old: RadarItem[], fresh: RadarItem[]): RadarItem[] {
  const m = new Map(old.map((i) => [i.id, i]));
  for (const i of fresh) m.set(i.id, i);
  const cutoff = Date.now() - MAX_AGE_MS;
  return [...m.values()].filter((i) => +new Date(i.publishedAt) > cutoff).sort(newest).slice(0, KEEP);
}

/** Local development: a JSON file. Not for serverless hosts, where the disk is read-only. */
export function fileStore(file = path.join(process.cwd(), ".data", "radar.json")): RadarStore {
  const load = async () => { try { return JSON.parse(await fs.readFile(file, "utf8")) as RadarItem[]; } catch { return []; } };
  return {
    load,
    async save(items) {
      await fs.mkdir(path.dirname(file), { recursive: true });
      await fs.writeFile(file, JSON.stringify(mergeItems(await load(), items)));
    },
  };
}

/** Production: Supabase (Postgres) over its REST API. Table is defined in supabase/radar.sql. */
function supabaseStore(url: string, key: string): RadarStore {
  const h = { apikey: key, Authorization: `Bearer ${key}`, "Content-Type": "application/json" };
  const api = `${url.replace(/\/$/, "")}/rest/v1/radar_items`;
  return {
    async load() {
      const out: RadarItem[] = [];
      for (let from = 0; from < KEEP; from += 1000) {
        const res = await fetch(`${api}?select=data&order=published_at.desc`, { headers: { ...h, "Range-Unit": "items", Range: `${from}-${from + 999}` }, next: { revalidate: 600 } });
        if (!res.ok) break;
        const rows = (await res.json()) as { data: RadarItem }[];
        out.push(...rows.map((r) => r.data));
        if (rows.length < 1000) break;
      }
      return out;
    },
    async save(items) {
      const rows = mergeItems([], items).map((data) => ({ id: data.id, published_at: data.publishedAt, data }));
      for (let i = 0; i < rows.length; i += 500) {
        const res = await fetch(`${api}?on_conflict=id`, { method: "POST", headers: { ...h, Prefer: "resolution=merge-duplicates,return=minimal" }, body: JSON.stringify(rows.slice(i, i + 500)) });
        if (!res.ok) throw new Error(`Supabase save failed: ${res.status}`);
      }
    },
  };
}

export function getStore(): RadarStore | null {
  const { SUPABASE_URL, SUPABASE_SERVICE_KEY, VERCEL } = process.env;
  if (SUPABASE_URL && SUPABASE_SERVICE_KEY) return supabaseStore(SUPABASE_URL, SUPABASE_SERVICE_KEY);
  return VERCEL ? null : fileStore();
}
