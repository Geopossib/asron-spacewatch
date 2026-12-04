import Magnetic from "@/components/fx/Magnetic";
import EmptyState from "@/components/ui/EmptyState";
import { Badge, Filters, PageHeader, fmt } from "@/components/ui/kit";
import data from "@/data/opportunities.json";
import type { Opportunity } from "@/types";

export const metadata = { title: "Opportunities" };

export default async function OpportunitiesPage({ searchParams }: { searchParams: Promise<{ category?: string }> }) {
  const { category } = await searchParams;
  const all = [...(data as Opportunity[])].sort((a, b) => a.deadline.localeCompare(b.deadline));
  const items = category ? all.filter((o) => o.category === category) : all;
  return (
    <>
      <PageHeader title="Opportunities" sub="Scholarships, fellowships, hackathons and grants. Sorted by the nearest deadline." />
      <Filters param="category" options={["Internship", "Scholarship", "Fellowship", "Hackathon", "Grant", "Competition"]} current={category} />
      {items.length === 0 && <EmptyState title="Nothing in this category yet" hint="Add entries in src/data/opportunities.json." />}
      <div className="grid gap-5 md:grid-cols-2">
        {items.map((o) => (
          <article key={o.id} className="glass flex flex-col gap-3 p-5">
            <div className="flex items-center justify-between"><Badge>{o.category}</Badge><span className="text-sm text-amber-700 dark:text-amber-400">Closes {fmt(o.deadline)}</span></div>
            <h3 className="font-display text-lg font-medium">{o.title}</h3>
            <p className="text-sm text-muted">{o.organiser}</p>
            <div className="flex flex-wrap gap-2">{o.eligibility.map((e) => <Badge key={e} tone="slate">{e}</Badge>)}</div>
            <Magnetic className="mt-auto w-fit"><a href={o.applyUrl} target="_blank" rel="noreferrer" className="rounded-lg bg-indigo-glow px-4 py-2 text-sm font-medium text-white hover:brightness-110">Apply now</a></Magnetic>
          </article>
        ))}
      </div>
    </>
  );
}
