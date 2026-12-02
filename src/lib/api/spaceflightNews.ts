import { cache } from "react";
import { safeFetch } from "./fetcher";
import type { ApiResult, Article, Report } from "@/types";

const BASE = "https://api.spaceflightnewsapi.net/v4";
interface Paged<T> { count: number; results: T[] }

async function list(path: string, limit: number, search?: string): Promise<ApiResult<Article[]>> {
  const q = new URLSearchParams({ limit: String(limit) });
  if (search) q.set("search", search);
  const res = await safeFetch<Paged<Article>>(`${BASE}/${path}/?${q}`, { count: 0, results: [] });
  return { ...res, data: res.data.results ?? [] };
}

export const getArticles = cache((limit = 20, search?: string) => list("articles", limit, search));
export const getReports = cache((limit = 20) => list("reports", limit) as Promise<ApiResult<Report[]>>);
export const getBlogs = cache((limit = 20) => list("blogs", limit));
