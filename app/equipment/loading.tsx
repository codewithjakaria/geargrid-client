export default function EquipmentSkeleton() {
  return (
    <section className="mx-auto max-w-[1408px] animate-pulse">
      {/* Header & Badge Skeleton */}
      <div className="mb-8 space-y-3">
        <div className="h-6 w-36 rounded-full bg-[#1a253b]" />
        <div className="h-9 w-64 rounded-xl bg-[#202c42]" />
        <div className="h-4 w-96 max-w-full rounded bg-[#16213a]" />
      </div>

      {/* Search & Filter Bar Skeleton */}
      <div className="mb-10 grid gap-3 rounded-2xl border border-[#202c42] bg-[#111a2e] p-4 sm:grid-cols-[1fr_200px]">
        <div className="h-11 rounded-xl bg-[#1a253b]" />
        <div className="h-11 rounded-xl bg-[#1a253b]" />
      </div>

      {/* Cards Grid Skeleton */}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
        {[1, 2, 3, 4, 5, 6].map(card => (
          <div
            key={card}
            className="overflow-hidden rounded-2xl border border-[#202c42] bg-[#111a2e]"
          >
            <div className="h-52 bg-[#1a253b]" />
            <div className="space-y-3.5 p-5">
              <div className="flex items-center justify-between">
                <div className="h-4 w-24 rounded bg-[#1a253b]" />
                <div className="h-4 w-16 rounded bg-[#16213a]" />
              </div>
              <div className="h-6 w-4/5 rounded bg-[#202c42]" />
              <div className="h-4 w-2/5 rounded bg-[#16213a]" />
              <div className="flex items-center justify-between border-t border-[#202c42] pt-4">
                <div className="h-6 w-28 rounded bg-[#202c42]" />
                <div className="h-9 w-24 rounded-lg bg-[#1a253b]" />
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
