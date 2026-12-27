export default function ContactLoading() {
  return (
    <div className="space-y-5 animate-pulse">
      <div className="border border-slate-300 border-t-2 border-t-[var(--zolf-accent)] bg-white p-5 dark:border-slate-700 dark:bg-[#111827]">
        <div className="h-2.5 w-32 bg-slate-200 dark:bg-slate-800" />
        <div className="mt-3 h-8 w-52 bg-slate-200 dark:bg-slate-800" />
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="h-64 border border-slate-300 bg-white p-5 dark:border-slate-700 dark:bg-[#111827]" />
        <div className="h-64 border border-slate-300 bg-white p-5 dark:border-slate-700 dark:bg-[#111827]" />
      </div>
    </div>
  );
}

