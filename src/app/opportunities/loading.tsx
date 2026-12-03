import { CardGridSkeleton, ListSkeleton, PageHeadSkeleton, PillsSkeleton, Skeleton } from "@/components/ui/Skeleton";
export default function Loading() {
  return (
    <>
      <PageHeadSkeleton />
      <PillsSkeleton n={6} />
      <CardGridSkeleton count={4} short cols="md:grid-cols-2" />
    </>
  );
}
