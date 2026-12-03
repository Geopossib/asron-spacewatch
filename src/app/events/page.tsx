import ApiNotice from "@/components/ui/ApiNotice";
import EmptyState from "@/components/ui/EmptyState";
import { Badge, PageHeader } from "@/components/ui/kit";
import { getUpcomingEvents } from "@/lib/api/launchLibrary";

export const metadata = { title: "Events" };

export default async function EventsPage() {
  const r = await getUpcomingEvents(15);
  return (
    <>
      <PageHeader title="Events" sub="Spacewalks, dockings, conferences and other milestones on the calendar." />
      <ApiNotice error={r.error} />
      {r.data.length === 0 && <EmptyState title="No upcoming events" hint="Check back soon." />}
      <ol className="space-y-4">
        {r.data.map((e) => {
          const d = new Date(e.date);
          return (
            <li key={e.id} className="glass flex gap-5 p-4 sm:p-5">
              <div className="grid size-16 shrink-0 place-items-center rounded-xl border border-line bg-canvas/60 text-center">
                <div><p className="font-display text-2xl font-semibold leading-none text-cyan-glow">{d.getDate()}</p><p className="text-xs text-muted">{d.toLocaleString("en-GB", { month: "short" })}</p></div>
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
        })}
      </ol>
    </>
  );
}
