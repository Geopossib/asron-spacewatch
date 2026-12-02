import type { ApiResult } from "@/types";

const ONE_HOUR = 3600;

/**
 * Cached fetch that never throws. Returns the fallback plus an error flag so
 * pages can render a notice instead of crashing when an API is throttled.
 */
export async function safeFetch<T>(
  url: string,
  fallback: T,
  revalidate = ONE_HOUR
): Promise<ApiResult<T>> {
  const fetchedAt = new Date().toISOString();
  try {
    const res = await fetch(url, {
      headers: { Accept: "application/json" },
      next: { revalidate },
    });
    if (res.status === 429) return { data: fallback, error: "rate_limited", fetchedAt };
    if (!res.ok) return { data: fallback, error: "unavailable", fetchedAt };
    return { data: (await res.json()) as T, error: null, fetchedAt };
  } catch {
    return { data: fallback, error: "unavailable", fetchedAt };
  }
}
