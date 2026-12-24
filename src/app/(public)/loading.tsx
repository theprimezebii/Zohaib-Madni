export default function PublicLoading() {
  return (
    <div className="space-y-12 pb-10 animate-pulse">
      {/* Hero Skeleton */}
      <div className="relative overflow-hidden border-2 border-[#0f172a]/20 bg-white p-7 sm:p-10 dark:border-slate-800 dark:bg-[#0b1120]">
        <div className="grid items-center gap-8 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-7">
            <div className="h-5 w-32 bg-slate-200 dark:bg-slate-800" />
            <div className="h-12 w-3/4 bg-slate-200 sm:h-14 dark:bg-slate-800" />
            <div className="space-y-2">
              <div className="h-4 w-full bg-slate-200 dark:bg-slate-800" />
              <div className="h-4 w-5/6 bg-slate-200 dark:bg-slate-800" />
            </div>
            <div className="flex flex-wrap gap-3 pt-2">
              <div className="h-11 w-36 bg-slate-300 dark:bg-slate-700" />
              <div className="h-11 w-36 bg-slate-200 dark:bg-slate-800" />
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="border-2 border-slate-200 bg-slate-50 p-5 dark:border-slate-800 dark:bg-[#111827]">
              <div className="flex items-center justify-between border-b border-slate-200 pb-3 dark:border-slate-800">
                <div className="h-3 w-28 bg-slate-200 dark:bg-slate-700" />
                <div className="h-3 w-16 bg-slate-200 dark:bg-slate-700" />
              </div>
              <div className="mt-4 grid grid-cols-2 gap-2.5">
                {[1, 2, 3, 4].map((i) => (
                  <div
                    key={i}
                    className="border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-[#0b1120]"
                  >
                    <div className="h-2.5 w-14 bg-slate-200 dark:bg-slate-700" />
                    <div className="mt-2 h-7 w-10 bg-slate-300 dark:bg-slate-600" />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Section Grid Skeleton */}
      <div className="space-y-5">
        <div className="flex items-end justify-between border-b-2 border-slate-200 pb-3 dark:border-slate-800">
          <div className="h-5 w-44 bg-slate-200 dark:bg-slate-800" />
          <div className="h-3 w-20 bg-slate-200 dark:bg-slate-800" />
        </div>

        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((card) => (
            <div
              key={card}
              className="space-y-4 border-2 border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#111827]"
            >
              <div className="h-36 w-full bg-slate-200 dark:bg-slate-800" />
              <div className="flex items-center justify-between">
                <div className="h-3 w-16 bg-[#ff4d00]/30" />
                <div className="h-3 w-12 bg-slate-200 dark:bg-slate-800" />
              </div>
              <div className="h-5 w-2/3 bg-slate-300 dark:bg-slate-700" />
              <div className="space-y-1.5">
                <div className="h-3.5 w-full bg-slate-200 dark:bg-slate-800" />
                <div className="h-3.5 w-4/5 bg-slate-200 dark:bg-slate-800" />
              </div>
              <div className="flex gap-2 pt-1">
                <div className="h-5 w-14 bg-slate-200 dark:bg-slate-800" />
                <div className="h-5 w-16 bg-slate-200 dark:bg-slate-800" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}