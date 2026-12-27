export default function AboutLoading() {
  return (
    <div className="space-y-5 animate-pulse">
      <div className="border border-slate-300 border-t-2 border-t-[var(--zolf-accent)] bg-white p-5 dark:border-slate-700 dark:bg-[#111827]">
        <div className="h-2.5 w-32 bg-slate-200 dark:bg-slate-800" />
        <div className="mt-3 h-8 w-48 bg-slate-200 dark:bg-slate-800" />
        <div className="mt-2 h-3.5 w-2/3 bg-slate-200 dark:bg-slate-800" />
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-24 border border-slate-300 bg-white p-4 dark:border-slate-700 dark:bg-[#111827]">
            <div className="h-2.5 w-20 bg-slate-200 dark:bg-slate-800" />
            <div className="mt-3 h-6 w-16 bg-slate-200 dark:bg-slate-800" />
          </div>
        ))}
      </div>

      <div className="space-y-3 border border-slate-300 bg-white p-5 dark:border-slate-700 dark:bg-[#111827]">
        <div className="h-4 w-40 bg-slate-200 dark:bg-slate-800" />
        <div className="h-3 w-full bg-slate-200 dark:bg-slate-800" />
        <div className="h-3 w-5/6 bg-slate-200 dark:bg-slate-800" />
      </div>
    </div>
  );
}

