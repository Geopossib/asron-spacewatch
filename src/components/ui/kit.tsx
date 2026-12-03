import Link from "next/link";
import type { Article, Launch } from "@/types";
import Countdown from "./Countdown";

export const fmt = (d: string) => new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });

export function PageHeader({ title, sub }: { title: string; sub: string }) {
  return (
    <div className="mb-8">
      <h1 className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">{title}</h1>
      <p className="mt-2 max-w-2xl text-muted">{sub}</p>
    </div>
  );
}

export function Filters({ param, options, current, base = {} }: { param: string; options: string[]; current?: string; base?: Record<string, string | undefined> }) {
  const href = (v?: string) => {
    const q = new URLSearchParams();
    for (const [k, x] of Object.entries(base)) if (x && k !== param) q.set(k, x);
    if (v) q.set(param, v);
    return `?${q}`;
  };
  return (
    <div className="mb-5 flex flex-wrap gap-2">
      {["All", ...options].map((o) => {
        const on = (o === "All" && !current) || o === current;
        return (
          <Link key={o} href={href(o === "All" ? undefined : o)} className={`rounded-full border px-3.5 py-1.5 text-sm transition-colors active:scale-95 ${on ? "border-cyan-glow/60 bg-cyan-glow/10 text-cyan-glow" : "border-line text-muted hover:text-fg"}`}>
            {o}
          </Link>
        );
      })}
    </div>
  );
}

const TONES = { cyan: "bg-cyan-glow/15 text-cyan-glow", green: "bg-emerald-500/15 text-emerald-400", amber: "bg-amber-500/15 text-amber-400", red: "bg-red-500/15 text-red-400", slate: "bg-line text-muted" };
export function Badge({ children, tone = "cyan" }: { children: React.ReactNode; tone?: keyof typeof TONES }) {
  return <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${TONES[tone]}`}>{children}</span>;
}
export const statusTone = (a: string): keyof typeof TONES => (a === "Go" || a === "Success" ? "green" : a === "TBD" ? "amber" : a === "Failure" ? "red" : "slate");

export function SearchBox({ q, placeholder }: { q?: string; placeholder: string }) {
  return <form className="mb-4"><input name="q" defaultValue={q} placeholder={placeholder} aria-label={placeholder} className="h-11 w-full max-w-md rounded-lg border border-line bg-card px-4 text-sm placeholder:text-muted" /></form>;
}

export function ArticleGrid({ items }: { items: Article[] }) {
  return (
    <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
      {items.map((a) => (
        <a key={a.id} href={a.url} target="_blank" rel="noreferrer" className="glass group flex flex-col overflow-hidden">
          <div className="h-44 overflow-hidden bg-line">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={a.image_url} alt="" loading="lazy" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
          </div>
          <div className="flex flex-1 flex-col gap-2 p-4">
            <div className="flex justify-between text-xs"><span className="text-cyan-glow">{a.news_site}</span><span className="text-muted">{fmt(a.published_at)}</span></div>
            <h3 className="font-display font-medium leading-snug">{a.title}</h3>
            <p className="line-clamp-3 text-sm text-muted">{a.summary}</p>
          </div>
        </a>
      ))}
    </div>
  );
}

export function LaunchCard({ l }: { l: Launch }) {
  return (
    <article className="glass flex flex-col overflow-hidden">
      <div className="relative h-40 bg-line">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {l.image && <img src={l.image} alt="" loading="lazy" className="h-full w-full object-cover" />}
        <div className="absolute left-3 top-3"><Badge tone={statusTone(l.status.abbrev)}>{l.status.name}</Badge></div>
      </div>
      <div className="flex flex-1 flex-col gap-3 p-4">
        <div>
          <h3 className="font-display font-medium leading-snug">{l.name}</h3>
          <p className="text-sm text-muted">{l.launch_service_provider.name}, {l.rocket.configuration.name}</p>
        </div>
        <Countdown to={l.net} />
        <p className="text-xs text-muted">{l.pad.name}, {l.pad.location.name}</p>
        {l.mission?.description && <p className="line-clamp-3 text-sm text-muted">{l.mission.description}</p>}
      </div>
    </article>
  );
}
