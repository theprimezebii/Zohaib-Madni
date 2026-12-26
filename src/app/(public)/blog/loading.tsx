export default function BlogLoading() {
  return (
    <div className="space-y-8 animate-pulse">
      {/* Hero Skeleton */}
      <div className="border-2 border-[#0f172a] bg-white p-6 dark:border-slate-700 dark:bg-[#111827] sm:p-8">
        <div className="h-3 w-40 bg-slate-200 dark:bg-slate-800" />
        <div className="mt-4 h-10 w-2/3 bg-slate-200 dark:bg-slate-800" />
        <div className="mt-3 h-4 w-1/2 bg-slate-200 dark:bg-slate-800" />
      </div>

      {/* Toolbar Skeleton */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-2 border-[#0f172a] bg-white p-3 dark:border-slate-700 dark:bg-[#111827]">
        <div className="flex gap-2">
          <div className="h-7 w-16 bg-slate-200 dark:bg-slate-800" />
          <div className="h-7 w-24 bg-slate-200 dark:bg-slate-800" />
          <div className="h-7 w-24 bg-slate-200 dark:bg-slate-800" />
        </div>
        <div className="h-7 w-48 bg-slate-200 dark:bg-slate-800" />
      </div>

      {/* Cards Skeleton */}
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {[1, 2, 3].map((i) => (
          <div
            key={i}
            className="h-32 border-2 border-[#0f172a] bg-white p-5 dark:border-slate-700 dark:bg-[#111827]"
          >
            <div className="h-3 w-20 bg-slate-200 dark:bg-slate-800" />
            <div className="mt-4 h-6 w-3/4 bg-slate-200 dark:bg-slate-800" />
          </div>
        ))}
      </div>
    </div>
  );
}
