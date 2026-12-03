import { Badge } from "@/components/ui/kit";
import type { SpaceEvent } from "@/types";

export default function EventItem({ e }: { e: SpaceEvent }) {
  const d = new Date(e.date);
  return (
    <li className="glass flex gap-5 p-4 sm:p-5">
      <div className="grid size-16 shrink-0 place-items-center rounded-xl border border-line bg-canvas/60 text-center">
        <div>
          <p className="font-display text-2xl font-semibold leading-none text-cyan-glow">{d.getUTCDate()}</p>
          <p className="text-xs text-muted">{d.toLocaleString("en-GB", { month: "short", timeZone: "UTC" })}</p>
        </div>
      </div>
      <div className="min-w-0">
        <div className="mb-1"><Badge>{e.type.name}</Badge></div>
        <h3 className="font-display font-medium">{e.name}</h3>
        {e.location && <p className="text-sm text-muted">{e.location}</p>}
        <p className="mt-1 line-clamp-2 text-sm text-muted">{e.description}</p>
        {e.news_url && <a href={e.news_url} target="_blank" rel="noreferrer" className="mt-2 inline-block text-sm text-cyan-glow hover:underline">Read more</a>}
      </div>
    </li>
  );
}
