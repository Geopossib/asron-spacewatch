import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { SpaceEvent } from "@/types";
import EventItem from "./EventItem";

const WEEK = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const shift = (y: number, m: number, by: number) => new Date(Date.UTC(y, m - 1 + by, 1)).toISOString().slice(0, 7);

export default function EventCalendar({ events, month, day }: { events: SpaceEvent[]; month: string; day?: string }) {
  const [y, m] = month.split("-").map(Number);
  const offset = (new Date(Date.UTC(y, m - 1, 1)).getUTCDay() + 6) % 7;
  const total = new Date(Date.UTC(y, m, 0)).getUTCDate();
  const cells: (number | null)[] = [...Array(offset).fill(null), ...Array.from({ length: total }, (_, i) => i + 1)];
  while (cells.length % 7) cells.push(null);

  const byDay = new Map<string, SpaceEvent[]>();
  for (const e of events) byDay.set(e.date.slice(0, 10), [...(byDay.get(e.date.slice(0, 10)) ?? []), e]);
  const today = new Date().toISOString().slice(0, 10);
  const nav = (mm: string) => `?view=calendar&m=${mm}`;
  const picked = day ? byDay.get(day) ?? [] : [];

  return (
    <>
      <div className="glass p-4 sm:p-6">
        <div className="mb-4 flex items-center justify-between">
          <Link href={nav(shift(y, m, -1))} aria-label="Previous month" className="grid size-9 place-items-center rounded-lg border border-line text-muted hover:text-fg"><ChevronLeft size={18} /></Link>
          <h2 className="font-display text-lg font-semibold">{new Date(Date.UTC(y, m - 1, 1)).toLocaleString("en-GB", { month: "long", year: "numeric", timeZone: "UTC" })}</h2>
          <Link href={nav(shift(y, m, 1))} aria-label="Next month" className="grid size-9 place-items-center rounded-lg border border-line text-muted hover:text-fg"><ChevronRight size={18} /></Link>
        </div>
        <div className="grid grid-cols-7 gap-1.5 text-center text-xs text-muted">{WEEK.map((w) => <div key={w} className="pb-1">{w}</div>)}</div>
        <div className="grid grid-cols-7 gap-1.5">
          {cells.map((n, i) => {
            if (!n) return <div key={i} />;
            const k = `${month}-${String(n).padStart(2, "0")}`;
            const list = byDay.get(k);
            const base = `flex aspect-square flex-col items-center justify-between rounded-lg border p-1.5 text-sm sm:p-2 ${k === today ? "border-cyan-glow/70" : "border-line"} ${k === day ? "bg-indigo-glow/25" : "bg-canvas/40"}`;
            const inner = (
              <>
                <span className={list ? "font-medium text-fg" : "text-muted"}>{n}</span>
                {list && <span className="flex gap-0.5">{list.slice(0, 3).map((e) => <i key={e.id} className="size-1.5 rounded-full bg-cyan-glow shadow-[0_0_6px_#22d3ee]" />)}</span>}
              </>
            );
            return list ? <Link key={i} href={`${nav(month)}&day=${k}`} aria-label={`${list.length} events on ${k}`} className={`${base} hover:border-cyan-glow/60`}>{inner}</Link> : <div key={i} className={base}>{inner}</div>;
          })}
        </div>
      </div>
      {day && (
        <section className="mt-6">
          <h3 className="mb-3 font-display text-lg font-semibold">{picked.length ? `Events on ${day}` : "No events on this day"}</h3>
          <ol className="space-y-4">{picked.map((e) => <EventItem key={e.id} e={e} />)}</ol>
        </section>
      )}
    </>
  );
}
