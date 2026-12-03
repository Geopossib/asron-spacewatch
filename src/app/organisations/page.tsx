import { LogoMark } from "@/components/ui/Visual";
import ApiNotice from "@/components/ui/ApiNotice";
import EmptyState from "@/components/ui/EmptyState";
import { Badge, Filters, PageHeader, SearchBox } from "@/components/ui/kit";
import { getOrganisations } from "@/lib/api/launchLibrary";

export const metadata = { title: "Organisations" };

export default async function OrganisationsPage({ searchParams }: { searchParams: Promise<{ q?: string; region?: string; type?: string }> }) {
  const { q, region, type } = await searchParams;
  const r = await getOrganisations();
  const items = r.data.filter((o) =>
    (!region || o.region === region) && (!type || o.type === type) &&
    (!q || `${o.name} ${o.abbrev}`.toLowerCase().includes(q.toLowerCase())));
  return (
    <>
      <PageHeader title="Organisations" sub="Space agencies, launch providers and research institutions worldwide." />
      <ApiNotice error={r.error} />
      <SearchBox q={q} placeholder="Search organisations" />
      <Filters param="region" options={["Africa", "Global"]} current={region} base={{ q, type }} />
      <Filters param="type" options={["Government", "Commercial", "Research"]} current={type} base={{ q, region }} />
      {items.length === 0 && <EmptyState title="No organisations match" hint="Clear a filter to see more." />}
      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {items.map((o) => (
          <a key={`${o.id}-${o.abbrev}`} href={o.info_url ?? "#"} target="_blank" rel="noreferrer" className="glass flex flex-col gap-2 p-5">
            <div className="flex items-center justify-between"><span className="flex items-center gap-3"><LogoMark src={o.logo_url} abbrev={o.abbrev} /><span className="font-display text-xl font-semibold text-cyan-glow">{o.abbrev}</span></span><Badge tone={o.type === "Commercial" ? "amber" : "cyan"}>{o.type}</Badge></div>
            <p className="font-medium">{o.name}</p>
            <p className="text-xs text-muted">{o.country_code}, {o.region}</p>
            <p className="line-clamp-3 text-sm text-muted">{o.description}</p>
          </a>
        ))}
      </div>
    </>
  );
}
