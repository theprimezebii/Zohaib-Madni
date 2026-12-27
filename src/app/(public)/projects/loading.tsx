export default function ProjectsLoading() {
  return (
    <div className="space-y-5 animate-pulse">
      <div className="border border-slate-300 border-t-2 border-t-[var(--zolf-accent)] bg-white p-5 dark:border-slate-700 dark:bg-[#111827]">
        <div className="h-2.5 w-36 bg-slate-200 dark:bg-slate-800" />
        <div className="mt-3 h-8 w-56 bg-slate-200 dark:bg-slate-800" />
        <div className="mt-2 h-3.5 w-1/2 bg-slate-200 dark:bg-slate-800" />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 border border-slate-300 bg-white p-2.5 dark:border-slate-700 dark:bg-[#111827]">
        <div className="flex gap-2">
          <div className="h-6 w-14 bg-slate-200 dark:bg-slate-800" />
          <div className="h-6 w-20 bg-slate-200 dark:bg-slate-800" />
          <div className="h-6 w-20 bg-slate-200 dark:bg-slate-800" />
        </div>
        <div className="h-6 w-44 bg-slate-200 dark:bg-slate-800" />
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <div key={i} className="overflow-hidden border border-slate-300 bg-white dark:border-slate-700 dark:bg-[#111827]">
            <div className="h-32 w-full bg-slate-200 dark:bg-slate-800" />
            <div className="space-y-2 p-4">
              <div className="h-2.5 w-20 bg-slate-200 dark:bg-slate-800" />
              <div className="h-5 w-3/4 bg-slate-200 dark:bg-slate-800" />
              <div className="h-3 w-full bg-slate-200 dark:bg-slate-800" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

