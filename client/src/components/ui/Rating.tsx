import { Star } from "lucide-react";

export const Rating = ({ value, count }: { value: number; count?: number }) => {
  return (
    <div className="flex items-center gap-1 text-sm text-slate-600 dark:text-slate-300">
      <div className="flex items-center">
        {Array.from({ length: 5 }).map((_, index) => {
          const filled = index + 1 <= Math.round(value);
          return (
            <Star
              key={index}
              className={`h-4 w-4 ${filled ? "fill-amber-400 text-amber-400" : "text-slate-300 dark:text-slate-700"}`}
            />
          );
        })}
      </div>
      <span>{value.toFixed(1)}</span>
      {typeof count === "number" && <span className="text-slate-400">({count})</span>}
    </div>
  );
};
