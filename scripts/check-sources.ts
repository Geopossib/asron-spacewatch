// Run: npm run check-sources. Prints which feeds respond and how many items each yields.
import { FEEDS, UA } from "../src/lib/radar/sources";
import { parseFeed } from "../src/lib/radar/ingest";

(async () => {
  for (const f of FEEDS) {
    try {
      const res = await fetch(f.url, { headers: { "User-Agent": UA }, signal: AbortSignal.timeout(10000) });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const n = parseFeed(await res.text(), f.name, f).length;
      console.log(`${n > 0 ? "OK  " : "EMPTY"} ${f.name}: ${n} items`);
    } catch (e) {
      console.log(`FAIL ${f.name}: ${(e as Error).message}  <- fix or remove in src/lib/radar/sources.ts`);
    }
  }
})();
