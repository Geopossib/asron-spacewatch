import { LogoMark } from "@/components/ui/Visual";
import ApiNotice from "@/components/ui/ApiNotice";
import EmptyState from "@/components/ui/EmptyState";
import { ArticleGrid, PageHeader } from "@/components/ui/kit";
import { getAfricaArticles } from "@/lib/api/africa";
import { getOrganisations } from "@/lib/api/launchLibrary";

export const metadata = { title: "Africa Space Radar" };

export default async function AfricaPage() {
  const [news, orgs] = await Promise.all([getAfricaArticles(), getOrganisations()]);
  const agencies = orgs.data.filter((o) => o.region === "Africa");
  return (
    <>
      <PageHeader title="Africa Space Radar" sub="Agencies, satellites and policy across the continent." />
      <ApiNotice error={news.error} />
      <h2 className="mb-4 font-display text-xl font-semibold">Space nations spotlight</h2>
      <div className="mb-10 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {agencies.map((a) => (
          <a key={a.id} href={a.info_url ?? "#"} target="_blank" rel="noreferrer" className="glass relative overflow-hidden p-5">
            <div aria-hidden className="absolute -right-8 -top-8 size-28 rounded-full border border-cyan-glow/20" />
            <div className="mb-3"><LogoMark src={a.logo_url} abbrev={a.abbrev} size="size-12" /></div>
            <p className="font-display text-2xl font-semibold text-cyan-glow">{a.abbrev}</p>
            <p className="text-sm font-medium">{a.name}</p>
            <p className="mt-2 line-clamp-3 text-sm text-muted">{a.description}</p>
          </a>
        ))}
      </div>
      <h2 className="mb-4 font-display text-xl font-semibold">Latest African space coverage</h2>
      {news.data.length ? <ArticleGrid items={news.data.slice(0, 18)} /> : <EmptyState title="No African stories right now" hint="New coverage appears here as it is published." />}
    </>
  );
}
