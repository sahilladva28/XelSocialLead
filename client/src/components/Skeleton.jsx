"use client";

export function Skeleton({ className = "" }) {
  return <div className={`skeleton-shimmer rounded-sm ${className}`} />;
}

export function AppShellSkeleton() {
  return (
    <div className="flex min-h-screen bg-parchment">
      {/* Sidebar Skeleton matching Dark Navy AppShell */}
      <aside className="hidden md:flex md:w-68 md:flex-col border-r border-dark-outline-variant bg-dark-background p-5 space-y-5">
        <Skeleton className="h-7 w-36 rounded-sm opacity-30" />
        <div className="rounded-sm border border-dark-outline-variant bg-dark-surface-container p-3 space-y-2">
          <Skeleton className="h-3.5 w-28 opacity-25" />
          <Skeleton className="h-2.5 w-20 opacity-20" />
        </div>
        <div className="space-y-2 pt-1">
          {Array.from({ length: 8 }).map((_, i) => (
            <div
              key={i}
              className="flex items-center gap-3 rounded-sm px-3 py-2.5"
            >
              <Skeleton className="h-4 w-4 rounded-sm shrink-0 opacity-25" />
              <Skeleton
                className={`h-3.5 opacity-25 ${
                  i % 2 === 0 ? "w-24" : "w-28"
                }`}
              />
            </div>
          ))}
        </div>
        <div className="mt-auto pt-4 border-t border-dark-outline-variant">
          <div className="flex items-center gap-3 rounded-sm p-2">
            <Skeleton className="h-8 w-8 rounded-full shrink-0 opacity-30" />
            <div className="space-y-1.5 flex-1">
              <Skeleton className="h-3.5 w-24 opacity-25" />
              <Skeleton className="h-2.5 w-32 opacity-20" />
            </div>
          </div>
        </div>
      </aside>

      {/* Main Area Skeleton */}
      <div className="flex flex-1 flex-col min-w-0">
        <header className="flex h-16 items-center justify-between border-b border-dust-grey bg-linen/70 px-6 sm:px-8">
          <Skeleton className="h-5 w-40" />
          <div className="flex items-center gap-2.5">
            <Skeleton className="h-9 w-9 rounded-sm" />
            <Skeleton className="h-9 w-9 rounded-sm" />
          </div>
        </header>

        <main className="flex-1 px-4 py-5 sm:px-8 lg:px-10 space-y-6">
          <div className="flex items-center justify-between">
            <div className="space-y-2">
              <Skeleton className="h-6 w-44" />
              <Skeleton className="h-3.5 w-72" />
            </div>
            <div className="flex items-center gap-2">
              <Skeleton className="h-9 w-24 rounded-sm" />
              <Skeleton className="h-9 w-28 rounded-sm" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className="rounded-md border border-dust-grey bg-light-surface-bright p-5 space-y-3"
              >
                <Skeleton className="h-3.5 w-24" />
                <Skeleton className="h-7 w-16" />
                <Skeleton className="h-2.5 w-28" />
              </div>
            ))}
          </div>
          <div className="rounded-md border border-dust-grey bg-light-surface-bright p-5 space-y-3">
            <div className="flex items-center justify-between pb-2">
              <Skeleton className="h-4 w-36" />
              <Skeleton className="h-8 w-44 rounded-sm" />
            </div>
            {Array.from({ length: 6 }).map((_, i) => (
              <div
                key={i}
                className="flex items-center justify-between gap-4 border-t border-light-outline-variant pt-3"
              >
                <div className="flex items-center gap-3">
                  <Skeleton className="h-7 w-7 rounded-full shrink-0" />
                  <Skeleton className="h-3.5 w-32" />
                </div>
                <Skeleton className="h-3.5 w-40 hidden sm:block" />
                <Skeleton className="h-5 w-16 rounded-full" />
                <Skeleton className="h-3.5 w-20" />
              </div>
            ))}
          </div>
        </main>
      </div>
    </div>
  );
}

export function TableRowsSkeleton({ rows = 6, cols = 6 }) {
  return (
    <>
      {Array.from({ length: rows }).map((_, rIdx) => (
        <tr key={rIdx}>
          {Array.from({ length: cols }).map((_, cIdx) => (
            <td key={cIdx} className="px-3.5 py-3.5">
              {cIdx === 0 ? (
                <div className="flex items-center gap-2.5">
                  <Skeleton className="h-7 w-7 rounded-full shrink-0" />
                  <Skeleton className="h-4 w-28" />
                </div>
              ) : (
                <Skeleton
                  className={`h-4 ${
                    cIdx === cols - 1 ? "ml-auto w-16" : "w-20 sm:w-28"
                  }`}
                />
              )}
            </td>
          ))}
        </tr>
      ))}
    </>
  );
}

export function LeadDetailSkeleton() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <Skeleton className="h-9 w-9 rounded-sm" />
          <div className="space-y-2">
            <Skeleton className="h-6 w-48" />
            <Skeleton className="h-4 w-32" />
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Skeleton className="h-9 w-28 rounded-sm" />
          <Skeleton className="h-9 w-24 rounded-sm" />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <div className="rounded-md border border-dust-grey bg-light-surface-bright p-6 space-y-4">
            <Skeleton className="h-5 w-36" />
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="space-y-2">
                  <Skeleton className="h-3 w-20" />
                  <Skeleton className="h-9 w-full rounded-sm" />
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-md border border-dust-grey bg-light-surface-bright p-6 space-y-4">
            <Skeleton className="h-5 w-40" />
            <Skeleton className="h-20 w-full rounded-sm" />
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="flex gap-3 pt-2">
                <Skeleton className="h-8 w-8 rounded-full shrink-0" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-4 w-48" />
                  <Skeleton className="h-3 w-full" />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-md border border-dust-grey bg-light-surface-bright p-6 space-y-4 h-fit">
          <Skeleton className="h-5 w-32" />
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="space-y-2">
              <Skeleton className="h-3 w-24" />
              <Skeleton className="h-10 w-full rounded-sm" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function KanbanSkeleton({ stages = 4 }) {
  return (
    <div className="space-y-4">
      {Array.from({ length: stages }).map((_, sIdx) => (
        <div
          key={sIdx}
          className="rounded-md border border-dust-grey bg-light-surface-bright p-4 space-y-3"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <Skeleton className="h-3 w-3 rounded-full" />
              <Skeleton className="h-5 w-28" />
              <Skeleton className="h-5 w-8 rounded-full" />
            </div>
            <Skeleton className="h-4 w-16" />
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 3 }).map((_, cIdx) => (
              <div
                key={cIdx}
                className="rounded-sm border border-light-outline-variant bg-parchment p-3.5 space-y-2.5"
              >
                <Skeleton className="h-4 w-36" />
                <Skeleton className="h-3 w-24" />
                <div className="flex items-center justify-between pt-1">
                  <Skeleton className="h-5 w-16 rounded-full" />
                  <Skeleton className="h-6 w-6 rounded-full" />
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

export function CalendarSkeleton() {
  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
      <div className="rounded-md border border-dust-grey bg-light-surface-bright p-5 lg:col-span-8 space-y-4">
        <div className="flex items-center justify-between">
          <Skeleton className="h-6 w-36" />
          <div className="flex gap-2">
            <Skeleton className="h-8 w-16 rounded-sm" />
            <Skeleton className="h-8 w-8 rounded-sm" />
            <Skeleton className="h-8 w-8 rounded-sm" />
          </div>
        </div>
        <div className="grid grid-cols-7 gap-2">
          {Array.from({ length: 35 }).map((_, i) => (
            <Skeleton key={i} className="h-20 w-full rounded-sm" />
          ))}
        </div>
      </div>

      <div className="rounded-md border border-dust-grey bg-light-surface-bright p-5 lg:col-span-4 space-y-4">
        <Skeleton className="h-5 w-36" />
        {Array.from({ length: 5 }).map((_, i) => (
          <div
            key={i}
            className="rounded-sm border border-light-outline-variant bg-parchment p-3.5 space-y-2"
          >
            <Skeleton className="h-4 w-40" />
            <Skeleton className="h-3 w-28" />
          </div>
        ))}
      </div>
    </div>
  );
}

export function IntegrationsSkeleton({ count = 4 }) {
  return (
    <div className="space-y-4">
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className="rounded-md border border-dust-grey bg-light-surface-bright p-5 flex items-center justify-between gap-4"
        >
          <div className="flex items-center gap-4">
            <Skeleton className="h-12 w-12 rounded-sm shrink-0" />
            <div className="space-y-2">
              <Skeleton className="h-5 w-44" />
              <Skeleton className="h-3.5 w-64" />
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Skeleton className="h-7 w-20 rounded-full" />
            <Skeleton className="h-9 w-24 rounded-sm" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function SettingsSkeleton() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="space-y-2">
          <Skeleton className="h-7 w-40" />
          <Skeleton className="h-4 w-64" />
        </div>
        <Skeleton className="h-10 w-32 rounded-sm" />
      </div>
      {Array.from({ length: 3 }).map((_, i) => (
        <div
          key={i}
          className="rounded-md border border-dust-grey bg-light-surface-bright p-6 space-y-4"
        >
          <Skeleton className="h-5 w-44" />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Skeleton className="h-10 w-full rounded-sm" />
            <Skeleton className="h-10 w-full rounded-sm" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function AdminOverviewSkeleton() {
  return (
    <div className="space-y-5">
      <div className="rounded-md border border-dust-grey bg-light-surface-bright p-5 space-y-4">
        <div className="flex items-center justify-between">
          <Skeleton className="h-5 w-40" />
          <Skeleton className="h-8 w-28 rounded-sm" />
        </div>
        <div className="space-y-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="flex items-center justify-between gap-4 border-t border-light-outline-variant pt-3">
              <div className="flex items-center gap-3">
                <Skeleton className="h-9 w-9 rounded-full shrink-0" />
                <div className="space-y-1.5">
                  <Skeleton className="h-4 w-36" />
                  <Skeleton className="h-3 w-48" />
                </div>
              </div>
              <Skeleton className="h-6 w-20 rounded-full" />
              <Skeleton className="h-8 w-32 rounded-sm" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
