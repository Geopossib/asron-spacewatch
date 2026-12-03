export function Skeleton({ className = "" }: { className?: string }) {
  return <div className={`shimmer ${className}`} />;
}

export function PageHeadSkeleton() {
  return <div className="mb-8"><Skeleton className="mb-3 h-9 w-64 rounded-lg" /><Skeleton className="h-4 w-96 max-w-full rounded-lg" /></div>;
}

export function PillsSkeleton({ n = 5 }: { n?: number }) {
  return <div className="mb-5 flex gap-2">{Array.from({ length: n }).map((_, i) => <Skeleton key={i} className="h-8 w-20 rounded-full" />)}</div>;
}

export function CardGridSkeleton({ count = 6, short = false, cols = "sm:grid-cols-2 xl:grid-cols-3" }: { count?: number; short?: boolean; cols?: string }) {
  return (
    <div className={`grid gap-5 ${cols}`} aria-busy="true">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="glass space-y-3 p-4">
          {!short && <Skeleton className="h-40 w-full rounded-lg" />}
          <Skeleton className="h-4 w-3/4 rounded-lg" />
          <Skeleton className="h-4 w-1/2 rounded-lg" />
          {short && <Skeleton className="h-10 w-full rounded-lg" />}
        </div>
      ))}
    </div>
  );
}

export function ListSkeleton({ count = 5 }: { count?: number }) {
  return (
    <div className="space-y-4" aria-busy="true">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="glass flex gap-5 p-5">
          <Skeleton className="size-16 shrink-0 rounded-xl" />
          <div className="flex-1 space-y-2"><Skeleton className="h-4 w-20 rounded-full" /><Skeleton className="h-4 w-2/3 rounded-lg" /><Skeleton className="h-4 w-full rounded-lg" /></div>
        </div>
      ))}
    </div>
  );
}
