import ApiNotice from "@/components/ui/ApiNotice";
import EmptyState from "@/components/ui/EmptyState";
import { Filters, LaunchCard, PageHeader } from "@/components/ui/kit";
import { getUpcomingLaunches } from "@/lib/api/launchLibrary";

export const metadata = { title: "Launches" };

export default async function LaunchesPage({ searchParams }: { searchParams: Promise<{ provider?: string }> }) {
  const { provider } = await searchParams;
  const r = await getUpcomingLaunches();
  const providers = [...new Set(r.data.map((l) => l.launch_service_provider.name))];
  const items = provider ? r.data.filter((l) => l.launch_service_provider.name === provider) : r.data;
  return (
    <>
      <PageHeader title="Launches" sub="Upcoming rocket launches with live countdowns, pads and mission details." />
      <ApiNotice error={r.error} />
      <Filters param="provider" options={providers} current={provider} />
      {items.length ? (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">{items.map((l) => <LaunchCard key={l.id} l={l} />)}</div>
      ) : <EmptyState title="No launches to show" hint="Launch data may be rate limited. Try again shortly." />}
    </>
  );
}
