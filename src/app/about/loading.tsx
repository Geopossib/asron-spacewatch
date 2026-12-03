import { CardGridSkeleton, ListSkeleton, PageHeadSkeleton, PillsSkeleton, Skeleton } from "@/components/ui/Skeleton";
export default function Loading() {
  return (
    <>
      <PageHeadSkeleton />
      <Skeleton className="mb-8 h-32 w-full rounded-2xl" />
      <CardGridSkeleton count={3} short cols="md:grid-cols-3" />
    </>
  );
}
