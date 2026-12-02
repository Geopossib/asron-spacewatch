import { cache } from "react";
import { safeFetch } from "./fetcher";
import agencies from "@/data/africanAgencies.json";
import type { ApiResult, Launch, Organisation, SpaceEvent } from "@/types";

const BASE = "https://ll.thespacedevs.com/2.2.0";
interface Paged<T> { count: number; results: T[] }

// LL2 uses ISO alpha-3 country codes.
const AFRICAN_CODES = new Set([
  "NGA", "ZAF", "EGY", "KEN", "DZA", "MAR", "GHA", "ETH", "RWA", "AGO", "SEN", "TUN", "UGA", "TZA", "MUS", "ZMB", "ZWE",
]);

export const getUpcomingLaunches = cache(async (limit = 15): Promise<ApiResult<Launch[]>> => {
  const res = await safeFetch<Paged<Launch>>(`${BASE}/launch/upcoming/?limit=${limit}`, { count: 0, results: [] });
  return { ...res, data: res.data.results ?? [] };
});

export const getUpcomingEvents = cache(async (limit = 15): Promise<ApiResult<SpaceEvent[]>> => {
  const res = await safeFetch<Paged<SpaceEvent>>(`${BASE}/event/upcoming/?limit=${limit}`, { count: 0, results: [] });
  return { ...res, data: res.data.results ?? [] };
});

interface RawAgency {
  id: number; name: string; abbrev: string; type: string; country_code: string;
  logo_url?: string | null; description?: string | null; info_url?: string | null;
}

function mapType(t: string): Organisation["type"] {
  if (t === "Commercial") return "Commercial";
  if (t === "Government") return "Government";
  return "Research";
}

export const getOrganisations = cache(async (): Promise<ApiResult<Organisation[]>> => {
  const res = await safeFetch<Paged<RawAgency>>(`${BASE}/agencies/?featured=true&limit=30`, { count: 0, results: [] });

  const remote: Organisation[] = (res.data.results ?? []).map((a) => ({
    id: a.id,
    name: a.name,
    abbrev: a.abbrev,
    type: mapType(a.type),
    country_code: a.country_code,
    region: AFRICAN_CODES.has(a.country_code) ? "Africa" : "Global",
    logo_url: a.logo_url ?? null,
    description: a.description ?? "",
    info_url: a.info_url ?? null,
  }));

  // Local African agencies win on conflicts so our descriptions and links stay curated.
  const local = agencies as Organisation[];
  const localKeys = new Set(local.map((o) => o.abbrev.toUpperCase()));
  const data = [...local, ...remote.filter((o) => !localKeys.has(o.abbrev.toUpperCase()))];

  // Local data keeps the page useful even when the API is throttled, so the error still surfaces.
  return { data, error: res.error, fetchedAt: res.fetchedAt };
});
