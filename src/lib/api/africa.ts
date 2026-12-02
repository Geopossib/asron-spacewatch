import { cache } from "react";
import { getArticles } from "./spaceflightNews";
import type { ApiResult, Article } from "@/types";

export const AFRICA_TERMS = ["Africa", "Nigeria", "South Africa", "Egypt", "Kenya", "NASRDA", "SANSA"];

// Free-text search is noisy, so keep only articles that actually mention the region.
const RELEVANT =
  /\b(africa|african|nigeria|nasrda|south africa|sansa|egypt|egsa|kenya|ksa|ghana|ethiopia|rwanda|algeria|asal|morocco|angola|senegal|tunisia)\b/i;

export const getAfricaArticles = cache(async (): Promise<ApiResult<Article[]>> => {
  const results = await Promise.all(AFRICA_TERMS.map((t) => getArticles(10, t)));

  const seen = new Map<number, Article>();
  for (const r of results) for (const a of r.data) seen.set(a.id, a);

  const data = [...seen.values()]
    .filter((a) => RELEVANT.test(`${a.title} ${a.summary}`))
    .sort((a, b) => +new Date(b.published_at) - +new Date(a.published_at));

  // Only report an error when every request failed; partial results are still useful.
  const allFailed = results.every((r) => r.error);
  return {
    data,
    error: allFailed ? results[0].error : null,
    fetchedAt: new Date().toISOString(),
  };
});
