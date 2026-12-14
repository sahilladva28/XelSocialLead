import { AdminOverviewSkeleton, Skeleton } from "@/components/Skeleton";

export default function AdminRouteLoading() {
  return (
    <div className="min-h-screen bg-parchment p-6 space-y-6">
      <div className="max-w-[1380px] mx-auto space-y-6">
        <div className="flex items-center justify-between rounded-md bg-on-accent p-5">
          <Skeleton className="h-7 w-48" />
          <Skeleton className="h-9 w-28 rounded-sm" />
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="rounded-md border border-dust-grey bg-light-surface-bright p-5 space-y-3"
            >
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-8 w-20" />
            </div>
          ))}
        </div>
        <AdminOverviewSkeleton />
      </div>
    </div>
  );
}
