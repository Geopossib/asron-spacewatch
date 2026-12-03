import ApiNotice from "@/components/ui/ApiNotice";
import EmptyState from "@/components/ui/EmptyState";
import { ArticleGrid, PageHeader } from "@/components/ui/kit";
import { getBlogs, getReports } from "@/lib/api/spaceflightNews";

export const metadata = { title: "Research" };

export default async function ResearchPage() {
  const [reports, blogs] = await Promise.all([getReports(12), getBlogs(12)]);
  return (
    <>
      <PageHeader title="Research" sub="Mission reports and technical write-ups, with source links." />
      <ApiNotice error={reports.error ?? blogs.error} />
      <h2 className="mb-4 font-display text-xl font-semibold">Reports</h2>
      <div className="mb-10">{reports.data.length ? <ArticleGrid items={reports.data} /> : <EmptyState title="No reports available" />}</div>
      <h2 className="mb-4 font-display text-xl font-semibold">Technical blogs</h2>
      {blogs.data.length ? <ArticleGrid items={blogs.data} /> : <EmptyState title="No blog posts available" />}
    </>
  );
}
