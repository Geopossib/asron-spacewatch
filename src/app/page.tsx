import ApiNotice from "@/components/ui/ApiNotice";
import EmptyState from "@/components/ui/EmptyState";
import { getUpcomingLaunches } from "@/lib/api/launchLibrary";
import { getArticles } from "@/lib/api/spaceflightNews";

export default async function HomePage() {
  const [launches, articles] = await Promise.all([getUpcomingLaunches(), getArticles(5)]);

  return (
    <div className="space-y-6">
      <h1 className="font-display text-2xl font-semibold">Space industry overview</h1>
      <ApiNotice error={launches.error ?? articles.error} />
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-line bg-card p-4">
          <p className="text-sm text-muted">Upcoming launches loaded</p>
          <p className="font-display text-3xl">{launches.data.length}</p>
        </div>
        <div className="rounded-xl border border-line bg-card p-4">
          <p className="text-sm text-muted">Latest articles loaded</p>
          <p className="font-display text-3xl">{articles.data.length}</p>
        </div>
      </div>
      {launches.data.length === 0 && articles.data.length === 0 && (
        <EmptyState title="No live data yet" hint="The shell works. The full Overview page arrives in Step 3." />
      )}
    </div>
  );
}
