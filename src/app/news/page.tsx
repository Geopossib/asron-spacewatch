import ApiNotice from "@/components/ui/ApiNotice";
import EmptyState from "@/components/ui/EmptyState";
import { ArticleGrid, Filters, PageHeader, SearchBox } from "@/components/ui/kit";
import { getArticles } from "@/lib/api/spaceflightNews";

export const metadata = { title: "Space News" };

export default async function NewsPage({ searchParams }: { searchParams: Promise<{ q?: string; source?: string }> }) {
  const { q, source } = await searchParams;
  const r = await getArticles(30, q);
  const sources = [...new Set(r.data.map((a) => a.news_site))].slice(0, 8);
  const items = source ? r.data.filter((a) => a.news_site === source) : r.data;
  return (
    <>
      <PageHeader title="Space news" sub="Global space coverage from leading outlets, refreshed hourly." />
      <ApiNotice error={r.error} />
      <SearchBox q={q} placeholder="Search articles" />
      <Filters param="source" options={sources} current={source} base={{ q }} />
      {items.length ? <ArticleGrid items={items} /> : <EmptyState title="No articles found" hint="Try a different search or source." />}
    </>
  );
}
