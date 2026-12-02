const statusStyles: Record<string, string> = {
  draft: "border-slate-300 bg-slate-100 text-slate-700",
  submitted: "border-amber-300 bg-amber-50 text-amber-800",
  pending_review: "border-amber-300 bg-amber-50 text-amber-800",
  approved: "border-sky-300 bg-sky-50 text-sky-800",
  scheduled: "border-violet-300 bg-violet-50 text-violet-800",
  published: "border-emerald-300 bg-emerald-50 text-emerald-800",
  rejected: "border-rose-300 bg-rose-50 text-rose-800",
};

export function AdminStatusBadge({ status }: { status: string }) {
  const label = status.replaceAll("_", " ");
  return (
    <span
      className={`inline-flex min-h-6 items-center rounded-full border px-2.5 text-xs font-medium capitalize ${statusStyles[status] ?? "border-border bg-muted text-muted-foreground"}`}
    >
      {label}
    </span>
  );
}
