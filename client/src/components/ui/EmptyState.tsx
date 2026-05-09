import { PackageSearch } from "lucide-react";
import { Link } from "react-router-dom";

export const EmptyState = ({
  title,
  message,
  actionLabel,
  actionTo
}: {
  title: string;
  message: string;
  actionLabel?: string;
  actionTo?: string;
}) => (
  <div className="surface flex min-h-80 flex-col items-center justify-center px-6 py-12 text-center">
    <PackageSearch className="h-12 w-12 text-coral" />
    <h2 className="mt-4 text-2xl font-bold text-slate-950 dark:text-white">{title}</h2>
    <p className="mt-2 max-w-md text-sm leading-6 text-slate-500 dark:text-slate-400">{message}</p>
    {actionLabel && actionTo && (
      <Link to={actionTo} className="btn-primary mt-6">
        {actionLabel}
      </Link>
    )}
  </div>
);
