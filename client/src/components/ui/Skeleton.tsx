export const Skeleton = ({ className = "" }: { className?: string }) => (
  <div
    className={`animate-shimmer rounded-lg bg-[linear-gradient(90deg,#e2e8f0_25%,#f8fafc_37%,#e2e8f0_63%)] bg-[length:700px_100%] dark:bg-[linear-gradient(90deg,#1e293b_25%,#334155_37%,#1e293b_63%)] ${className}`}
  />
);

export const ProductCardSkeleton = () => (
  <div className="surface overflow-hidden">
    <Skeleton className="aspect-[4/3] rounded-none" />
    <div className="space-y-3 p-4">
      <Skeleton className="h-4 w-24" />
      <Skeleton className="h-5 w-full" />
      <Skeleton className="h-4 w-32" />
      <div className="flex items-center justify-between">
        <Skeleton className="h-6 w-20" />
        <Skeleton className="h-10 w-10" />
      </div>
    </div>
  </div>
);
