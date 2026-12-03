import { CardGridSkeleton, ListSkeleton, PageHeadSkeleton, PillsSkeleton, Skeleton } from "@/components/ui/Skeleton";
export default function Loading() {
  return (
    <>
      <PageHeadSkeleton />
      <Skeleton className="mb-4 h-11 w-full max-w-md rounded-lg" />
      <PillsSkeleton />
      <CardGridSkeleton />
    </>
  );
}
