import { CardGridSkeleton, ListSkeleton, PageHeadSkeleton, PillsSkeleton, Skeleton } from "@/components/ui/Skeleton";
export default function Loading() {
  return (
    <>
      <PageHeadSkeleton />
      <Skeleton className="mb-4 h-11 w-full max-w-md rounded-lg" />
      <PillsSkeleton n={3} />
      <PillsSkeleton n={4} />
      <CardGridSkeleton count={6} short />
    </>
  );
}
