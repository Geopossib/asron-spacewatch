import Link from "next/link";
import { CalendarDays, List } from "lucide-react";
import EventCalendar from "@/components/events/EventCalendar";
import EventItem from "@/components/events/EventItem";
import ApiNotice from "@/components/ui/ApiNotice";
import EmptyState from "@/components/ui/EmptyState";
import { PageHeader } from "@/components/ui/kit";
import { getUpcomingEvents } from "@/lib/api/launchLibrary";

export const metadata = { title: "Events" };

export default async function EventsPage({ searchParams }: { searchParams: Promise<{ view?: string; m?: string; day?: string }> }) {
  const { view, m, day } = await searchParams;
  const r = await getUpcomingEvents(15);
  const calendar = view === "calendar";
  // Open on the month of the first upcoming event so the grid is never empty by default.
  const month = m && /^\d{4}-\d{2}$/.test(m) ? m : (r.data[0]?.date ?? new Date().toISOString()).slice(0, 7);
  const tab = (on: boolean) => `flex items-center gap-2 rounded-md px-3.5 py-1.5 text-sm ${on ? "bg-indigo-glow/25 text-cyan-glow" : "text-muted hover:text-fg"}`;

  return (
    <>
      <PageHeader title="Events" sub="Spacewalks, dockings, conferences and other milestones on the calendar." />
      <ApiNotice error={r.error} />
      <div className="mb-6 inline-flex rounded-lg border border-line bg-card p-1" role="tablist" aria-label="Event view">
        <Link href="?view=list" className={tab(!calendar)}><List size={16} /> List</Link>
        <Link href={`?view=calendar&m=${month}`} className={tab(calendar)}><CalendarDays size={16} /> Calendar</Link>
      </div>
      {calendar ? (
        <EventCalendar events={r.data} month={month} day={day} />
      ) : r.data.length === 0 ? (
        <EmptyState title="No upcoming events" hint="Check back soon." />
      ) : (
        <ol className="space-y-4">{r.data.map((e) => <EventItem key={e.id} e={e} />)}</ol>
      )}
    </>
  );
}
