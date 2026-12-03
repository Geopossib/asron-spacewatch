import { CardGridSkeleton, ListSkeleton, PageHeadSkeleton, PillsSkeleton, Skeleton } from "@/components/ui/Skeleton";
export default function Loading() {
  return (
    <>
      <PageHeadSkeleton />
      <CardGridSkeleton count={3} />
      <div className="h-10" />
      <CardGridSkeleton count={3} />
    </>
  );
}
