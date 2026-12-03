import Link from "next/link";
import ApiNotice from "@/components/ui/ApiNotice";
import EmptyState from "@/components/ui/EmptyState";
import { Badge, PageHeader, SearchBox, fmt } from "@/components/ui/kit";
import { SpaceImage } from "@/components/ui/Visual";
import { getRadar } from "@/lib/radar/ingest";
import type { RadarCategory } from "@/types";

export const metadata = { title: "Space Radar" };

const CATS: RadarCategory[] = ["News", "Event", "Scholarship", "Internship", "Job", "Grant"];
const TONE = { News: "cyan", Event: "green", Scholarship: "amber", Internship: "amber", Job: "red", Grant: "slate" } as const;
const PER = 24;

export default async function RadarPage({ searchParams }: { searchParams: Promise<{ cat?: string; q?: string; africa?: string; page?: string }> }) {
  const { cat, q, africa, page } = await searchParams;
  const r = await getRadar();
  const items = r.items.filter((i) => (!cat || i.category === cat) && (!africa || i.africa) && (!q || `${i.title} ${i.summary}`.toLowerCase().includes(q.toLowerCase())));
  const pages = Math.max(1, Math.ceil(items.length / PER));
  const p = Math.min(pages, Math.max(1, Number(page) || 1));
  const href = (o: Record<string, string | undefined>) => {
    const u = new URLSearchParams();
    for (const [k, v] of Object.entries({ cat, q, africa, ...o })) if (v) u.set(k, v);
    return `?${u}`;
  };
  const pill = (on: boolean) => `rounded-full border px-3.5 py-1.5 text-sm transition-colors active:scale-95 ${on ? "border-cyan-glow/60 bg-cyan-glow/10 text-cyan-glow" : "border-line text-muted hover:text-fg"}`;
  const okCount = r.sources.filter((s) => s.ok).length;

  return (
    <>
      <PageHeader title="Space Radar" sub="One live feed of space news, events, scholarships, internships, jobs and grants, gathered from across the industry." />
      <ApiNotice error={r.error} />
      <div className="mb-6 grid gap-3 sm:grid-cols-3">
        {[[r.items.length.toLocaleString(), "items tracked"], [`${okCount} of ${r.sources.length}`, "sources responding"], [new Date(r.fetchedAt).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" }), "last refreshed (hourly)"]].map(([v, l]) => (
          <div key={l} className="glass p-4"><p className="font-display text-2xl font-semibold text-cyan-glow">{v}</p><p className="text-sm text-muted">{l}</p></div>
        ))}
      </div>
      <SearchBox q={q} placeholder="Search the radar" />
      <div className="mb-3 flex flex-wrap gap-2">
        <Link href={href({ cat: undefined })} className={pill(!cat)}>All</Link>
        {CATS.map((c) => <Link key={c} href={href({ cat: c })} className={pill(cat === c)}>{c} <span className="text-muted">{r.items.filter((i) => i.category === c).length.toLocaleString()}</span></Link>)}
      </div>
      <div className="mb-6"><Link href={href({ africa: africa ? undefined : "1" })} className={pill(!!africa)}>Africa focus</Link></div>

      {items.length === 0 ? <EmptyState title="Nothing matches" hint="Clear a filter or try another search." /> : (
        <ul className="space-y-3">
          {items.slice((p - 1) * PER, p * PER).map((i) => (
            <li key={i.id}>
              <a href={i.url} target="_blank" rel="noreferrer" className="glass flex gap-4 p-4">
                <div className="hidden size-20 shrink-0 overflow-hidden rounded-lg bg-line sm:block"><SpaceImage src={i.image} seed={i.id} /></div>
                <div className="min-w-0">
                  <div className="mb-1 flex flex-wrap items-center gap-2 text-xs"><Badge tone={TONE[i.category]}>{i.category}</Badge>{i.africa && <Badge tone="slate">Africa</Badge>}<span className="text-muted">{i.source}, {fmt(i.publishedAt)}</span></div>
                  <h3 className="font-display font-medium leading-snug">{i.title}</h3>
                  <p className="mt-1 line-clamp-2 text-sm text-muted">{i.summary}</p>
                </div>
              </a>
            </li>
          ))}
        </ul>
      )}

      {pages > 1 && (
        <nav className="mt-8 flex items-center justify-between text-sm" aria-label="Pagination">
          {p > 1 ? <Link href={href({ page: String(p - 1) })} className={pill(false)}>Previous</Link> : <span />}
          <span className="text-muted">Page {p} of {pages}</span>
          {p < pages ? <Link href={href({ page: String(p + 1) })} className={pill(false)}>Next</Link> : <span />}
        </nav>
      )}

      <details className="glass mt-10 p-4 text-sm">
        <summary className="cursor-pointer font-medium">Source status</summary>
        <ul className="mt-3 grid gap-2 sm:grid-cols-2">{r.sources.map((s) => <li key={s.name} className="flex justify-between"><span>{s.name}</span><span className={s.ok ? "text-emerald-400" : s.note ? "text-amber-400" : "text-red-400"}>{s.ok ? `${s.count} items` : s.note ?? "unavailable"}</span></li>)}</ul>
      </details>
    </>
  );
}
