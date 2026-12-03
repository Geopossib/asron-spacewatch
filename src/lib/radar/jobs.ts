/* eslint-disable @typescript-eslint/no-explicit-any */
import type { RadarItem } from "@/types";
import { isAfrica, urlKey } from "./classify";
import { UA } from "./sources";

const { USAJOBS_KEY: uk, USAJOBS_EMAIL: ue, ADZUNA_APP_ID: aid, ADZUNA_APP_KEY: akey } = process.env;

async function J(url: string, headers: Record<string, string> = {}): Promise<any> {
  const r = await fetch(url, { headers: { "User-Agent": UA, ...headers }, next: { revalidate: 3600 }, signal: AbortSignal.timeout(10000) });
  if (!r.ok) throw new Error(String(r.status));
  return r.json();
}

function job(source: string, title: string, url: string, summary: string, date: string | number, place: string): RadarItem | null {
  if (!title || !/^https?:/.test(url)) return null;
  const d = new Date(date);
  return {
    id: urlKey(url), source, url, image: null,
    title: place ? `${title} (${place})` : title,
    summary: String(summary ?? "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim().slice(0, 220),
    publishedAt: isNaN(+d) ? new Date().toISOString() : d.toISOString(),
    category: /\bintern(ship)?s?\b|trainee|co-?op/i.test(title) ? "Internship" : "Job",
    africa: isAfrica(`${title} ${summary} ${place}`),
  };
}
const keep = (xs: (RadarItem | null)[]) => xs.filter((x): x is RadarItem => x !== null);
async function some(jobs: Promise<RadarItem[]>[]) {
  const r = await Promise.allSettled(jobs);
  const ok = r.filter((x): x is PromiseFulfilledResult<RadarItem[]> => x.status === "fulfilled");
  if (!ok.length) throw new Error("all requests failed");
  return ok.flatMap((x) => x.value);
}

// Official US government jobs API (free key: developer.usajobs.gov). NASA is organisation code NN.
const usajobs = () => some(["Organization=NN", "Keyword=aerospace"].map(async (q) => {
  const d = await J(`https://data.usajobs.gov/api/search?${q}&ResultsPerPage=250`, { Host: "data.usajobs.gov", "User-Agent": ue!, "Authorization-Key": uk! });
  return keep((d.SearchResult?.SearchResultItems ?? []).map((i: any) => { const m = i.MatchedObjectDescriptor;
    return job("USAJOBS", m.PositionTitle, m.PositionURI, m.UserArea?.Details?.JobSummary, m.PublicationStartDate, m.PositionLocationDisplay ?? ""); }));
}));

// Job search API covering many countries (free key: developer.adzuna.com).
const COUNTRIES = ["gb", "us", "za", "ca", "au", "de", "fr", "in", "nl"];
const adzuna = () => some(COUNTRIES.flatMap((c) => ["aerospace", "satellite"].map(async (w) => {
  const d = await J(`https://api.adzuna.com/v1/api/jobs/${c}/search/1?app_id=${aid}&app_key=${akey}&results_per_page=50&what=${w}`);
  return keep((d.results ?? []).map((r: any) => job("Adzuna", r.title, r.redirect_url, r.description, r.created, [r.company?.display_name, r.location?.display_name].filter(Boolean).join(", "))));
})));

// Public job-board APIs used by space companies. Board names are guesses: confirm with npm run check-sources.
const GREENHOUSE: Record<string, string> = { relativity: "Relativity Space", astranis: "Astranis", planetlabs: "Planet", axiomspace: "Axiom Space" };
const LEVER: Record<string, string> = { spire: "Spire Global" };
const boards = () => some([
  ...Object.entries(GREENHOUSE).map(async ([t, n]) => keep(((await J(`https://boards-api.greenhouse.io/v1/boards/${t}/jobs`)).jobs ?? []).map((j: any) => job(n, j.title, j.absolute_url, "", j.updated_at, j.location?.name ?? "")))),
  ...Object.entries(LEVER).map(async ([t, n]) => keep(((await J(`https://api.lever.co/v0/postings/${t}?mode=json`)) ?? []).map((j: any) => job(n, j.text, j.hostedUrl, j.descriptionPlain, j.createdAt, j.categories?.location ?? "")))),
]);

export const JOB_SOURCES = [
  { name: "USAJOBS (NASA and aerospace)", enabled: !!(uk && ue), note: "Needs USAJOBS_KEY and USAJOBS_EMAIL", run: usajobs },
  { name: "Adzuna (9 countries)", enabled: !!(aid && akey), note: "Needs ADZUNA_APP_ID and ADZUNA_APP_KEY", run: adzuna },
  { name: "Company career boards", enabled: true, note: "", run: boards },
];
