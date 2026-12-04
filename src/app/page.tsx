import Link from "next/link";
import { Rocket, Orbit, Globe, FileText } from "lucide-react";
import CountUp from "@/components/fx/CountUp";
import GlobeScene from "@/components/fx/Globe";
import RevealText from "@/components/fx/RevealText";
import Ticker from "@/components/fx/Ticker";
import ApiNotice from "@/components/ui/ApiNotice";
import Countdown from "@/components/ui/Countdown";
import { ArticleGrid, Badge, fmt, statusTone } from "@/components/ui/kit";
import { getAfricaArticles } from "@/lib/api/africa";
import { getUpcomingEvents, getUpcomingLaunches } from "@/lib/api/launchLibrary";
import { getArticles, getReports } from "@/lib/api/spaceflightNews";

export default async function HomePage() {
  const [L, A, E, R, AF] = await Promise.all([getUpcomingLaunches(), getArticles(6), getUpcomingEvents(5), getReports(5), getAfricaArticles()]);
  const next = L.data[0];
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
        <GlobeScene className="pointer-events-none absolute -bottom-24 -right-28 w-[24rem] max-w-none sm:-right-8 sm:w-[34rem]" />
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
      </section>

      <div className="grid gap-8 xl:grid-cols-[1fr_22rem]">
        <section>
          <div className="mb-4 flex items-baseline justify-between"><h2 className="font-display text-xl font-semibold">Top stories</h2><Link href="/news" className="text-sm text-cyan-glow">All news</Link></div>
          <ArticleGrid items={A.data.slice(0, 4)} />
        </section>
        <aside>
          <h2 className="mb-4 font-display text-xl font-semibold">Upcoming events</h2>
          <div className="glass divide-y divide-line">
            {E.data.length === 0 && <p className="p-4 text-sm text-muted">No events available right now.</p>}
            {E.data.map((e) => (
              <div key={e.id} className="p-4"><p className="text-xs text-cyan-glow">{fmt(e.date)}</p><p className="mt-1 text-sm font-medium">{e.name}</p></div>
            ))}
          </div>
        </aside>
      </div>
    </div>
  );
}
