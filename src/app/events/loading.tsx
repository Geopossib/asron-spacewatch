import { CardGridSkeleton, ListSkeleton, PageHeadSkeleton, PillsSkeleton, Skeleton } from "@/components/ui/Skeleton";
export default function Loading() {
  return (
    <>
      <PageHeadSkeleton />
      <Skeleton className="mb-6 h-11 w-52 rounded-lg" />
      <ListSkeleton />
    </>
  );
}
