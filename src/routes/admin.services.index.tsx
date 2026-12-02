import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { BriefcaseBusiness, ExternalLink, Plus, Search, Trash2 } from "lucide-react";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { AdminPageHeader } from "@/features/admin/components/AdminPageHeader";
import { AdminStatusBadge } from "@/features/admin/components/AdminStatusBadge";
import { useServices } from "@/features/public/services";
import fetchApi from "@/lib/api";

type StatusFilter = "all" | "draft" | "published";

export const Route = createFileRoute("/admin/services/")({
  component: () => (
    <ProtectedRoute requiredPermission="canManageServices">
      <ServicesAdminList />
    </ProtectedRoute>
  ),
});

function ServicesAdminList() {
  const { data = [], isLoading, error } = useServices(true);
  const queryClient = useQueryClient();
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<StatusFilter>("all");
  const [group, setGroup] = useState("all");
  const [deleteError, setDeleteError] = useState("");
  const [deletingId, setDeletingId] = useState<number | null>(null);

  async function deleteService(id: number, title: string) {
    if (!window.confirm(`Delete “${title}”? This permanently removes the service page.`)) return;
    setDeletingId(id);
    setDeleteError("");
    try {
      const result = await fetchApi(`/services/index.php?id=${id}`, { method: "DELETE" });
      if (!result.success) throw new Error(result.message || "Could not delete this service.");
      await queryClient.invalidateQueries({ queryKey: ["services"], refetchType: "all" });
    } catch (deleteFailure) {
      setDeleteError(deleteFailure instanceof Error ? deleteFailure.message : "Could not delete this service.");
    } finally {
      setDeletingId(null);
    }
  }
  const groups = Array.from(new Set(data.map((service) => service.service_group))).sort();
  const filtered = useMemo(
    () =>
      data.filter((service) => {
        const matchesQuery = `${service.title} ${service.service_group} ${service.slug}`
          .toLowerCase()
          .includes(query.trim().toLowerCase());
        const matchesStatus = status === "all" || service.status === status;
        const matchesGroup = group === "all" || service.service_group === group;
        return matchesQuery && matchesStatus && matchesGroup;
      }),
    [data, group, query, status],
  );
  const counts = {
    all: data.length,
    draft: data.filter((service) => service.status === "draft").length,
    published: data.filter((service) => service.status === "published").length,
  };

  return (
    <div className="mx-auto max-w-7xl">
      <AdminPageHeader
        title="Services"
        description="Manage service pages, homepage visibility, and catalogue order."
        action={
          <Link
            to="/admin/services/new"
            className="inline-flex h-10 items-center gap-2 rounded-md bg-primary px-4 text-sm font-semibold text-primary-foreground transition hover:bg-primary/90"
          >
            <Plus className="h-4 w-4" /> Add service
          </Link>
        }
      />

      <div className="mt-6 rounded-lg border border-border bg-background p-4 sm:p-5">
        <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_220px]">
          <label className="relative block">
            <span className="sr-only">Search services</span>
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
            />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search services or groups"
              className="h-10 w-full rounded-md border border-input bg-background pl-9 pr-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
          </label>
          <label className="flex items-center gap-2 text-sm text-muted-foreground">
            <span className="shrink-0">Group</span>
            <select
              value={group}
              onChange={(event) => setGroup(event.target.value)}
              className="h-10 min-w-0 flex-1 rounded-md border border-input bg-background px-3 text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <option value="all">All groups</option>
              {groups.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </label>
        </div>
        <div className="mt-4 flex flex-wrap gap-2" aria-label="Filter services by status">
          {(["all", "draft", "published"] as const).map((item) => (
            <button
              key={item}
              type="button"
              aria-pressed={status === item}
              onClick={() => setStatus(item)}
              className={`inline-flex h-9 items-center gap-2 rounded-md border px-3 text-sm capitalize transition ${status === item ? "border-primary bg-primary text-primary-foreground" : "border-border bg-background text-muted-foreground hover:bg-accent hover:text-foreground"}`}
            >
              {item === "all" ? "All services" : item}
              <span
                className={status === item ? "text-primary-foreground/75" : "text-muted-foreground"}
              >
                {counts[item]}
              </span>
            </button>
          ))}
        </div>
      </div>

      {deleteError && (
        <p role="alert" className="mt-4 rounded-md border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive">
          {deleteError}
        </p>
      )}

      {isLoading ? (
        <div className="mt-6 rounded-lg border border-border bg-background p-8 text-sm text-muted-foreground">
          Loading services…
        </div>
      ) : error ? (
        <div
          role="alert"
          className="mt-6 rounded-lg border border-destructive/30 bg-destructive/5 p-5 text-sm text-destructive"
        >
          Could not load services.{" "}
          {error instanceof Error ? error.message : "Check your admin access and try again."}
        </div>
      ) : data.length === 0 ? (
        <div className="mt-6 rounded-lg border border-dashed border-border bg-background px-5 py-14 text-center">
          <BriefcaseBusiness className="mx-auto h-8 w-8 text-muted-foreground" />
          <h2 className="mt-3 font-semibold text-foreground">No services yet</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Create the first service page to start your catalogue.
          </p>
          <Link
            to="/admin/services/new"
            className="mt-5 inline-flex h-10 items-center gap-2 rounded-md bg-primary px-4 text-sm font-semibold text-primary-foreground"
          >
            <Plus className="h-4 w-4" /> Add service
          </Link>
        </div>
      ) : filtered.length === 0 ? (
        <div className="mt-6 rounded-lg border border-dashed border-border bg-background px-5 py-12 text-center text-sm text-muted-foreground">
          No services match these filters. Try another search or status.
        </div>
      ) : (
        <>
          <div className="mt-4 space-y-3 md:hidden">
            {filtered.map((service) => (
              <article
                key={service.id}
                className="rounded-lg border border-border bg-background p-4"
              >
                <div className="flex gap-3">
                  {service.image_url ? (
                    <img
                      src={service.image_url}
                      alt=""
                      className="h-16 w-20 shrink-0 rounded-md bg-muted object-cover"
                    />
                  ) : (
                    <div className="grid h-16 w-20 shrink-0 place-items-center rounded-md bg-muted text-muted-foreground">
                      <BriefcaseBusiness className="h-5 w-5" />
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <h2 className="truncate font-semibold text-foreground">{service.title}</h2>
                    <p className="mt-1 truncate text-xs text-muted-foreground">
                      {service.service_group}
                    </p>
                    <div className="mt-2">
                      <AdminStatusBadge status={service.status} />
                    </div>
                  </div>
                </div>
                <div className="mt-4 flex items-center justify-between border-t border-border pt-3 text-xs text-muted-foreground">
                  <span>
                    {service.show_on_home ? "Shown on homepage" : "Not on homepage"} · Order{" "}
                    {service.sort_order ?? 0}
                  </span>
                  <div className="inline-flex items-center gap-2">
                    <Link
                      className="rounded-md border border-input px-3 py-1.5 text-xs font-medium text-foreground hover:bg-accent"
                      to="/admin/services/$id/edit"
                      params={{ id: String(service.id) }}
                    >
                      Edit
                    </Link>
                    <button
                      type="button"
                      onClick={() => void deleteService(service.id, service.title)}
                      disabled={deletingId !== null}
                      aria-label={`Delete ${service.title}`}
                      className="inline-flex items-center gap-1.5 rounded-md border border-destructive/30 px-2.5 py-1.5 text-xs font-medium text-destructive hover:bg-destructive/10 disabled:cursor-wait disabled:opacity-60"
                    >
                      <Trash2 aria-hidden="true" className="h-3.5 w-3.5" />
                      {deletingId === service.id ? "Deleting…" : "Delete"}
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>

          <div className="mt-4 hidden overflow-hidden rounded-lg border border-border bg-background md:block">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-muted/50 text-left text-xs font-medium text-muted-foreground">
                  <tr>
                    <th className="px-4 py-3">Service</th>
                    <th className="px-4 py-3">Group</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Homepage</th>
                    <th className="px-4 py-3">Order</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {filtered.map((service) => (
                    <tr key={service.id} className="transition-colors hover:bg-muted/25">
                      <td className="min-w-64 px-4 py-3">
                        <div className="flex items-center gap-3">
                          {service.image_url ? (
                            <img
                              src={service.image_url}
                              alt=""
                              className="h-12 w-16 rounded bg-muted object-cover"
                            />
                          ) : (
                            <div className="grid h-12 w-16 place-items-center rounded bg-muted text-muted-foreground">
                              <BriefcaseBusiness className="h-4 w-4" />
                            </div>
                          )}
                          <div className="min-w-0">
                            <div className="truncate font-medium text-foreground">
                              {service.title}
                            </div>
                            <div className="truncate text-xs text-muted-foreground">
                              /services/{service.slug}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-muted-foreground">{service.service_group}</td>
                      <td className="px-4 py-3">
                        <AdminStatusBadge status={service.status} />
                      </td>
                      <td className="px-4 py-3 text-muted-foreground">
                        {service.show_on_home ? "Shown" : "Hidden"}
                      </td>
                      <td className="px-4 py-3 tabular-nums text-muted-foreground">
                        {service.sort_order ?? 0}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex gap-2">
                          <Link
                            className="rounded-md border border-input px-3 py-1.5 text-xs font-medium hover:bg-accent"
                            to="/admin/services/$id/edit"
                            params={{ id: String(service.id) }}
                          >
                            Edit
                          </Link>
                          <button
                            type="button"
                            onClick={() => void deleteService(service.id, service.title)}
                            disabled={deletingId !== null}
                            aria-label={`Delete ${service.title}`}
                            className="grid h-8 w-8 place-items-center rounded-md border border-destructive/30 text-destructive hover:bg-destructive/10 disabled:cursor-wait disabled:opacity-60"
                            title="Delete service"
                          >
                            <Trash2 aria-hidden="true" className="h-3.5 w-3.5" />
                          </button>
                          {service.status === "published" && (
                            <Link
                              target="_blank"
                              aria-label={`Open ${service.title} public page`}
                              className="grid h-8 w-8 place-items-center rounded-md border border-input hover:bg-accent"
                              to="/services/$slug"
                              params={{ slug: service.slug }}
                            >
                              <ExternalLink className="h-3.5 w-3.5" />
                            </Link>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
