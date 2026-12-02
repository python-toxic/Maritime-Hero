import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { useAdminFaqs, useDeleteFaq } from "@/features/faq";
import { formatDate } from "@/features/insights";
import { AdminPageHeader } from "@/features/admin/components/AdminPageHeader";
import { AdminStatusBadge } from "@/features/admin/components/AdminStatusBadge";

export const Route = createFileRoute("/admin/faq/")({
  head: () => ({ meta: [{ title: "FAQ — SOS India Admin" }] }),
  component: FaqList,
});

function FaqList() {
  const { data: faqs = [], isLoading } = useAdminFaqs();
  const deleteMutation = useDeleteFaq();
  const [q, setQ] = useState("");
  const [status, setStatus] = useState<"all" | "draft" | "published">("all");
  const [category, setCategory] = useState("all");
  const [confirm, setConfirm] = useState<string | null>(null);
  const categories = Array.from(new Set(faqs.map((faq) => faq.category))).sort();

  const filtered = useMemo(() => {
    const s = q.trim().toLowerCase();
    const sorted = [...faqs].sort((a, b) => (a.updatedAt < b.updatedAt ? 1 : -1));
    return sorted.filter((f) => {
      const matchesQuery =
        !s || f.question.toLowerCase().includes(s) || f.category.toLowerCase().includes(s);
      return (
        matchesQuery &&
        (status === "all" || f.status === status) &&
        (category === "all" || f.category === category)
      );
    });
  }, [category, faqs, q, status]);

  const target = confirm ? faqs.find((f) => f.id === confirm) : null;

  return (
    <>
      <AdminPageHeader
        title="FAQs"
        description="Manage answers and keep published guidance up to date."
        action={
          <Link
            to="/admin/faq/new"
            className="inline-flex h-10 w-full items-center justify-center rounded-md bg-primary px-4 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 sm:w-auto"
          >
            Create FAQ
          </Link>
        }
      />

      <div className="mt-6 grid gap-3 rounded-lg border border-border bg-background p-4 sm:grid-cols-[minmax(0,1fr)_220px_180px] sm:p-5">
        <label className="relative block">
          <span className="sr-only">Search FAQs</span>
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
          />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search questions or categories"
            className="h-10 w-full rounded-md border border-input bg-background pl-9 pr-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
          />
        </label>
        <label className="flex items-center gap-2 text-sm text-muted-foreground">
          <span>Category</span>
          <select
            value={category}
            onChange={(event) => setCategory(event.target.value)}
            className="h-10 min-w-0 flex-1 rounded-md border border-input bg-background px-3 text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <option value="all">All categories</option>
            {categories.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </label>
        <label className="flex items-center gap-2 text-sm text-muted-foreground">
          <span>Status</span>
          <select
            value={status}
            onChange={(event) => setStatus(event.target.value as typeof status)}
            className="h-10 min-w-0 flex-1 rounded-md border border-input bg-background px-3 text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <option value="all">All statuses</option>
            <option value="draft">Draft</option>
            <option value="published">Published</option>
          </select>
        </label>
      </div>

      {/* Mobile: card list */}
      <div className="mt-4 space-y-3 sm:hidden">
        {filtered.length === 0 && (
          <div className="rounded-lg border border-dashed border-border bg-background px-4 py-8 text-center text-sm text-muted-foreground">
            No FAQs found.
          </div>
        )}
        {filtered.map((f) => (
          <div key={f.id} className="rounded-lg border border-border bg-background p-4 space-y-3">
            <div>
              <div className="text-sm font-medium text-foreground">{f.question}</div>
              <div className="mt-1 flex items-center gap-2 text-xs text-muted-foreground">
                <span className="font-semibold text-primary">{f.category}</span>
                <span>·</span>
                <span>{formatDate(f.updatedAt)}</span>
                <span>·</span>
                <AdminStatusBadge status={f.status} />
              </div>
            </div>
            <div className="flex gap-2">
              <Link
                to="/admin/faq/$id/edit"
                params={{ id: f.id }}
                className="flex-1 rounded-md border border-input bg-background px-3 py-2 text-center text-xs font-medium text-foreground hover:bg-accent"
              >
                Edit
              </Link>
              <button
                onClick={() => setConfirm(f.id)}
                className="flex-1 rounded-md border border-input bg-background px-3 py-2 text-xs font-medium text-destructive hover:bg-destructive/10"
              >
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Desktop: table */}
      <div className="mt-4 hidden overflow-hidden rounded-lg border border-border bg-background sm:block">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-muted/50 text-left text-xs uppercase tracking-wide text-muted-foreground">
              <tr>
                <th className="px-5 py-3 font-medium">Question</th>
                <th className="px-5 py-3 font-medium">Category</th>
                <th className="px-5 py-3 font-medium">Status</th>
                <th className="px-5 py-3 font-medium">Updated Date</th>
                <th className="px-5 py-3 text-right font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-5 py-10 text-center text-muted-foreground">
                    No FAQs found.
                  </td>
                </tr>
              )}
              {filtered.map((f) => (
                <tr key={f.id} className="hover:bg-muted/30">
                  <td className="px-5 py-3">
                    <div
                      className="font-medium text-foreground max-w-md truncate"
                      title={f.question}
                    >
                      {f.question}
                    </div>
                  </td>
                  <td className="px-5 py-3 text-muted-foreground">{f.category}</td>
                  <td className="whitespace-nowrap px-5 py-3">
                    <AdminStatusBadge status={f.status} />
                  </td>
                  <td className="whitespace-nowrap px-5 py-3 text-muted-foreground">
                    {formatDate(f.updatedAt)}
                  </td>
                  <td className="px-5 py-3 text-right">
                    <div className="inline-flex gap-2">
                      <Link
                        to="/admin/faq/$id/edit"
                        params={{ id: f.id }}
                        className="rounded-md border border-input bg-background px-3 py-1.5 text-xs font-medium text-foreground transition-colors hover:bg-accent"
                      >
                        Edit
                      </Link>
                      <button
                        onClick={() => setConfirm(f.id)}
                        className="rounded-md border border-input bg-background px-3 py-1.5 text-xs font-medium text-destructive transition-colors hover:bg-destructive/10"
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {target && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/30 px-4"
          onClick={() => setConfirm(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm rounded-lg border border-border bg-background p-6 shadow-lg"
          >
            <h3 className="text-base font-semibold text-foreground">Delete FAQ?</h3>
            <p className="mt-2 text-sm text-muted-foreground">
              "{target.question}" will be permanently removed. This cannot be undone.
            </p>
            <div className="mt-6 flex justify-end gap-2">
              <button
                onClick={() => setConfirm(null)}
                className="h-9 rounded-md border border-input bg-background px-4 text-sm font-medium text-foreground hover:bg-accent"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  deleteMutation.mutate(target.id);
                  setConfirm(null);
                }}
                className="h-9 rounded-md bg-destructive px-4 text-sm font-medium text-destructive-foreground hover:bg-destructive/90"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
