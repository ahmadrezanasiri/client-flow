function Block({ className }: { className: string }) {
  return (
    <div
      className={`animate-pulse rounded-xl border border-zinc-200 bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900/70 ${className}`}
    />
  );
}

export function DashboardSkeleton() {
  return (
    <div className="space-y-6" aria-busy="true" aria-label="Loading dashboard">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Block className="h-32" />
        <Block className="h-32" />
        <Block className="h-32" />
        <Block className="h-32" />
      </div>
      <Block className="h-96" />
    </div>
  );
}

export function ListSkeleton() {
  return (
    <div className="space-y-6" aria-busy="true" aria-label="Loading">
      <Block className="h-12 w-full max-w-sm" />
      <Block className="h-96" />
    </div>
  );
}
