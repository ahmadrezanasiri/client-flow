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

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <Block className="h-96 xl:col-span-8" />
        <Block className="h-96 xl:col-span-4" />
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <Block className="h-96 xl:col-span-8" />
        <Block className="h-96 xl:col-span-4" />
      </div>
    </div>
  );
}

export function ClientDetailSkeleton() {
  return (
    <div
      className="space-y-6"
      aria-busy="true"
      aria-label="Loading client profile"
    >
      <Block className="h-36" />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Block className="h-32" />
        <Block className="h-32" />
        <Block className="h-32" />
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <Block className="h-96 xl:col-span-8" />
        <div className="space-y-6 xl:col-span-4">
          <Block className="h-64" />
          <Block className="h-64" />
        </div>
      </div>
    </div>
  );
}

export function InvoiceSkeleton() {
  return (
    <div
      className="mx-auto max-w-[800px] space-y-6"
      aria-busy="true"
      aria-label="Loading invoice"
    >
      <Block className="h-16" />
      <Block className="h-[720px]" />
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
