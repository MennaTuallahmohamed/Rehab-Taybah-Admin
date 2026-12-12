export default function Loading() {
  return (
    <div className="animate-pulse space-y-5" aria-label="جارٍ التحميل">
      <div className="flex items-end justify-between gap-4">
        <div className="space-y-2">
          <div className="h-8 w-52 rounded-xl bg-muted" />
          <div className="h-3.5 w-72 max-w-full rounded-lg bg-muted/70" />
        </div>
        <div className="h-9 w-28 rounded-xl bg-muted/70" />
      </div>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <div key={index} className="card flex items-center gap-3 p-4">
            <div className="size-10 rounded-xl bg-muted" />
            <div className="flex-1 space-y-2">
              <div className="h-2.5 w-24 rounded bg-muted" />
              <div className="h-4 w-16 rounded bg-muted/80" />
            </div>
          </div>
        ))}
      </div>
      <div className="card overflow-hidden">
        <div className="border-b border-line p-4">
          <div className="h-9 w-full rounded-xl bg-muted/70" />
        </div>
        {Array.from({ length: 7 }).map((_, index) => (
          <div key={index} className="flex items-center gap-4 border-b border-line px-4 py-4 last:border-0">
            <div className="size-4 rounded bg-muted" />
            <div className="size-9 rounded-full bg-muted" />
            <div className="flex-1 space-y-2">
              <div className="h-3 w-40 rounded bg-muted" />
              <div className="h-2.5 w-24 rounded bg-muted/70" />
            </div>
            <div className="h-6 w-20 rounded-full bg-muted/70" />
          </div>
        ))}
      </div>
    </div>
  );
}
