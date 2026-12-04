import Link from "next/link";
import { Rocket, Orbit, Globe, FileText } from "lucide-react";
import CountUp from "@/components/fx/CountUp";
import GlobeScene from "@/components/fx/Globe";
import RevealText from "@/components/fx/RevealText";
import Ticker from "@/components/fx/Ticker";
import { SpaceImage } from "@/components/ui/Visual";
import ApiNotice from "@/components/ui/ApiNotice";
import Countdown from "@/components/ui/Countdown";
import { Badge, fmt, statusTone } from "@/components/ui/kit";
import { getAfricaArticles } from "@/lib/api/africa";
import { getUpcomingEvents, getUpcomingLaunches } from "@/lib/api/launchLibrary";
import { getArticles, getReports } from "@/lib/api/spaceflightNews";

export default async function HomePage() {
  const [L, A, E, R, AF] = await Promise.all([getUpcomingLaunches(), getArticles(6), getUpcomingEvents(5), getReports(5), getAfricaArticles()]);
  const next = L.data[0];
  const pads = L.data.slice(0, 4).flatMap((l): [number, number][] => { const la = parseFloat(l.pad.latitude ?? ""), lo = parseFloat(l.pad.longitude ?? ""); return isNaN(la) || isNaN(lo) ? [] : [[la, lo]]; });
  const [top, ...rest] = A.data;
  const missions = new Set(L.data.map((l) => l.mission?.name).filter(Boolean)).size;
  const kpis = [
    { label: "Upcoming launches", v: L.data.length, Icon: Rocket },
    { label: "Orbital missions queued", v: missions, Icon: Orbit },
    { label: "African space stories", v: AF.data.length, Icon: Globe },
    { label: "Latest reports", v: R.data.length, Icon: FileText },
  ];
  return (
    <div className="space-y-10">
      <ApiNotice error={L.error ?? A.error} />
      <Ticker items={A.data.slice(0, 8)} />
      <section className="glass relative overflow-hidden p-8 sm:p-12">
        <div className="aurora" aria-hidden />
        <GlobeScene pads={pads} className="pointer-events-none absolute -bottom-24 -right-28 w-[24rem] max-w-none sm:-right-8 sm:w-[34rem]" />
        <div aria-hidden className="pointer-events-none absolute inset-0 bg-gradient-to-r from-card via-card/60 to-transparent" />
        <div aria-hidden className="pointer-events-none absolute -right-28 -top-28 size-[30rem] opacity-70">
          {[100, 72, 44].map((p, i) => (
            <div key={p} className="absolute rounded-full border border-cyan-glow/25" style={{ inset: `${(100 - p) / 2}%`, animation: `orbit ${28 + i * 18}s linear infinite ${i % 2 ? "reverse" : ""}` }}>
              <span className="absolute -top-1 left-1/2 size-2 rounded-full bg-cyan-glow shadow-[0_0_14px_#22d3ee]" />
            </div>
          ))}
        </div>
        <div className="relative max-w-2xl">
          <p className="text-sm text-cyan-glow">Next major launch</p>
          <h1 className="mt-2 font-display text-3xl font-semibold leading-tight tracking-tight sm:text-5xl"><RevealText text={next ? next.name : "Launch data is loading"} /></h1>
          {next && (
            <>
              <p className="mt-3 text-muted">{next.launch_service_provider.name} from {next.pad.location.name}</p>
              <div className="mt-6"><Countdown to={next.net} big /></div>
              <div className="mt-6 flex items-center gap-3">
                <Badge tone={statusTone(next.status.abbrev)}>{next.status.name}</Badge>
                <Link href="/launches" className="text-sm text-cyan-glow hover:underline">See all launches</Link>
              </div>
            </>
          )}
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpis.map(({ label, v, Icon }) => (
          <div key={label} className="glass flex items-center gap-4 p-5">
            <div className="grid size-11 place-items-center rounded-xl bg-indigo-glow/15 text-cyan-glow"><Icon size={22} /></div>
            <div><p className="font-display text-3xl font-semibold"><CountUp to={v} /></p><p className="text-sm text-muted">{label}</p></div>
          </div>
        ))}
        {top && (
          <a href={top.url} target="_blank" rel="noreferrer" className="glass group flex flex-col overflow-hidden sm:col-span-2 sm:row-span-2">
            <div className="min-h-48 flex-1 overflow-hidden bg-line"><SpaceImage src={top.image_url} seed={String(top.id)} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" /></div>
            <div className="p-5">
              <p className="text-xs text-cyan-glow">Featured, {top.news_site}</p>
              <h2 className="mt-1 font-display text-xl font-semibold leading-snug">{top.title}</h2>
              <p className="mt-2 line-clamp-3 text-sm text-muted">{top.summary}</p>
            </div>
          </a>
        )}
        <div className="glass p-5 sm:col-span-2">
          <div className="mb-3 flex items-baseline justify-between"><h2 className="font-display text-lg font-semibold">Upcoming events</h2><Link href="/events" className="text-sm text-cyan-glow">Calendar</Link></div>
          {E.data.length === 0 && <p className="text-sm text-muted">No events available right now.</p>}
          {E.data.slice(0, 3).map((e) => (
            <div key={e.id} className="flex gap-3 border-t border-line py-2 first:border-0"><span className="w-24 shrink-0 text-xs text-cyan-glow">{fmt(e.date)}</span><span className="text-sm">{e.name}</span></div>
          ))}
        </div>
        {rest.slice(0, 2).map((a) => (
          <a key={a.id} href={a.url} target="_blank" rel="noreferrer" className="glass p-5">
            <p className="text-xs text-cyan-glow">{a.news_site}</p>
            <h3 className="mt-1 font-display font-medium leading-snug">{a.title}</h3>
            <p className="mt-2 line-clamp-2 text-sm text-muted">{a.summary}</p>
          </a>
        ))}
      </section>
      <div className="text-right"><Link href="/news" className="text-sm text-cyan-glow">All news</Link></div>
    </div>
  );
}
