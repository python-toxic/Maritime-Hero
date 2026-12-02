import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { ExternalLink, GraduationCap, Plus, Search, Trash2 } from "lucide-react";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { AdminPageHeader } from "@/features/admin/components/AdminPageHeader";
import { AdminStatusBadge } from "@/features/admin/components/AdminStatusBadge";
import { useCourses } from "@/features/public/courses";
import fetchApi from "@/lib/api";

type StatusFilter = "all" | "draft" | "published";

export const Route = createFileRoute("/admin/courses/")({
  component: () => (
    <ProtectedRoute requiredPermission="canManageCourses">
      <CourseList />
    </ProtectedRoute>
  ),
});

function CourseList() {
  const { data = [], isLoading, error } = useCourses(true);
  const queryClient = useQueryClient();
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<StatusFilter>("all");
  const [group, setGroup] = useState("all");
  const [deleteError, setDeleteError] = useState("");
  const [deletingId, setDeletingId] = useState<number | null>(null);

  async function deleteCourse(id: number, title: string) {
    if (!window.confirm(`Delete “${title}”? This permanently removes the course page.`)) return;
    setDeletingId(id);
    setDeleteError("");
    try {
      const result = await fetchApi(`/courses/index.php?id=${id}`, { method: "DELETE" });
      if (!result.success) throw new Error(result.message || "Could not delete this course.");
      await queryClient.invalidateQueries({ queryKey: ["courses"], refetchType: "all" });
    } catch (deleteFailure) {
      setDeleteError(deleteFailure instanceof Error ? deleteFailure.message : "Could not delete this course.");
    } finally {
      setDeletingId(null);
    }
  }
  const groups = Array.from(new Set(data.map((course) => course.course_group))).sort();
  const filtered = useMemo(
    () =>
      data.filter((course) => {
        const matchesQuery = `${course.title} ${course.course_group} ${course.slug}`
          .toLowerCase()
          .includes(query.trim().toLowerCase());
        const matchesStatus = status === "all" || course.status === status;
        const matchesGroup = group === "all" || course.course_group === group;
        return matchesQuery && matchesStatus && matchesGroup;
      }),
    [data, group, query, status],
  );
  const counts = {
    all: data.length,
    draft: data.filter((course) => course.status === "draft").length,
    published: data.filter((course) => course.status === "published").length,
  };

  return (
    <div className="mx-auto max-w-7xl">
      <AdminPageHeader
        title="Courses"
        description="Manage course pages and choose which published courses appear on the homepage. Courses publish directly without review or scheduling."
        action={
          <Link
            to="/admin/courses/new"
            className="inline-flex h-10 items-center gap-2 rounded-md bg-primary px-4 text-sm font-semibold text-primary-foreground transition hover:bg-primary/90"
          >
            <Plus className="h-4 w-4" /> Add course
          </Link>
        }
      />

      <div className="mt-6 rounded-lg border border-border bg-background p-4 sm:p-5">
        <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_220px]">
          <label className="relative block">
            <span className="sr-only">Search courses</span>
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
            />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search courses or categories"
              className="h-10 w-full rounded-md border border-input bg-background pl-9 pr-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
          </label>
          <label className="flex items-center gap-2 text-sm text-muted-foreground">
            <span className="shrink-0">Category</span>
            <select
              value={group}
              onChange={(event) => setGroup(event.target.value)}
              className="h-10 min-w-0 flex-1 rounded-md border border-input bg-background px-3 text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <option value="all">All categories</option>
              {groups.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </label>
        </div>
        <div className="mt-4 flex flex-wrap gap-2" aria-label="Filter courses by status">
          {(["all", "draft", "published"] as const).map((item) => (
            <button
              key={item}
              type="button"
              aria-pressed={status === item}
              onClick={() => setStatus(item)}
              className={`inline-flex h-9 items-center gap-2 rounded-md border px-3 text-sm capitalize transition ${status === item ? "border-primary bg-primary text-primary-foreground" : "border-border bg-background text-muted-foreground hover:bg-accent hover:text-foreground"}`}
            >
              {item === "all" ? "All courses" : item}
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
          Loading courses…
        </div>
      ) : error ? (
        <div
          role="alert"
          className="mt-6 rounded-lg border border-destructive/30 bg-destructive/5 p-5 text-sm text-destructive"
        >
          Could not load courses. Check your admin access and API connection.
        </div>
      ) : data.length === 0 ? (
        <div className="mt-6 rounded-lg border border-dashed border-border bg-background px-5 py-14 text-center">
          <GraduationCap className="mx-auto h-8 w-8 text-muted-foreground" />
          <h2 className="mt-3 font-semibold text-foreground">No courses yet</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Create the first course page to start the training catalogue.
          </p>
          <Link
            to="/admin/courses/new"
            className="mt-5 inline-flex h-10 items-center gap-2 rounded-md bg-primary px-4 text-sm font-semibold text-primary-foreground"
          >
            <Plus className="h-4 w-4" /> Add course
          </Link>
        </div>
      ) : filtered.length === 0 ? (
        <div className="mt-6 rounded-lg border border-dashed border-border bg-background px-5 py-12 text-center text-sm text-muted-foreground">
          No courses match these filters. Try another search or status.
        </div>
      ) : (
        <>
          <div className="mt-4 space-y-3 md:hidden">
            {filtered.map((course) => (
              <article
                key={course.id}
                className="rounded-lg border border-border bg-background p-4"
              >
                <div className="flex gap-3">
                  {course.image_url ? (
                    <img
                      src={course.image_url}
                      alt=""
                      className="h-16 w-20 shrink-0 rounded-md bg-muted object-cover"
                    />
                  ) : (
                    <div className="grid h-16 w-20 shrink-0 place-items-center rounded-md bg-muted text-muted-foreground">
                      <GraduationCap className="h-5 w-5" />
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <h2 className="truncate font-semibold text-foreground">{course.title}</h2>
                    <p className="mt-1 truncate text-xs text-muted-foreground">
                      {course.course_group}
                      {course.duration ? ` · ${course.duration}` : ""}
                    </p>
                    <div className="mt-2">
                      <AdminStatusBadge status={course.status} />
                    </div>
                  </div>
                </div>
                <div className="mt-4 flex items-center justify-between border-t border-border pt-3 text-xs text-muted-foreground">
                  <span>
                    {course.show_on_home ? "Shown on homepage" : "Not on homepage"} · Order{" "}
                    {course.sort_order}
                  </span>
                  <div className="inline-flex items-center gap-2">
                    <Link
                      className="rounded-md border border-input px-3 py-1.5 text-xs font-medium text-foreground hover:bg-accent"
                      to="/admin/courses/$id/edit"
                      params={{ id: String(course.id) }}
                    >
                      Edit
                    </Link>
                    <button
                      type="button"
                      onClick={() => void deleteCourse(course.id, course.title)}
                      disabled={deletingId !== null}
                      aria-label={`Delete ${course.title}`}
                      className="inline-flex items-center gap-1.5 rounded-md border border-destructive/30 px-2.5 py-1.5 text-xs font-medium text-destructive hover:bg-destructive/10 disabled:cursor-wait disabled:opacity-60"
                    >
                      <Trash2 aria-hidden="true" className="h-3.5 w-3.5" />
                      {deletingId === course.id ? "Deleting…" : "Delete"}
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
                    <th className="px-4 py-3">Course</th>
                    <th className="px-4 py-3">Category</th>
                    <th className="px-4 py-3">Format / duration</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Homepage</th>
                    <th className="px-4 py-3">Order</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {filtered.map((course) => (
                    <tr key={course.id} className="transition-colors hover:bg-muted/25">
                      <td className="min-w-64 px-4 py-3">
                        <div className="flex items-center gap-3">
                          {course.image_url ? (
                            <img
                              src={course.image_url}
                              alt=""
                              className="h-12 w-16 rounded bg-muted object-cover"
                            />
                          ) : (
                            <div className="grid h-12 w-16 place-items-center rounded bg-muted text-muted-foreground">
                              <GraduationCap className="h-4 w-4" />
                            </div>
                          )}
                          <div className="min-w-0">
                            <div className="truncate font-medium text-foreground">
                              {course.title}
                            </div>
                            <div className="truncate text-xs text-muted-foreground">
                              /training/{course.slug}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-muted-foreground">{course.course_group}</td>
                      <td className="px-4 py-3 text-muted-foreground">
                        {[course.delivery_format, course.duration].filter(Boolean).join(" / ") ||
                          "—"}
                      </td>
                      <td className="px-4 py-3">
                        <AdminStatusBadge status={course.status} />
                      </td>
                      <td className="px-4 py-3 text-muted-foreground">
                        {course.show_on_home ? "Shown" : "Hidden"}
                      </td>
                      <td className="px-4 py-3 tabular-nums text-muted-foreground">
                        {course.sort_order}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex gap-2">
                          <Link
                            className="rounded-md border border-input px-3 py-1.5 text-xs font-medium hover:bg-accent"
                            to="/admin/courses/$id/edit"
                            params={{ id: String(course.id) }}
                          >
                            Edit
                          </Link>
                          <button
                            type="button"
                            onClick={() => void deleteCourse(course.id, course.title)}
                            disabled={deletingId !== null}
                            aria-label={`Delete ${course.title}`}
                            className="grid h-8 w-8 place-items-center rounded-md border border-destructive/30 text-destructive hover:bg-destructive/10 disabled:cursor-wait disabled:opacity-60"
                            title="Delete course"
                          >
                            <Trash2 aria-hidden="true" className="h-3.5 w-3.5" />
                          </button>
                          {course.status === "published" && (
                            <Link
                              target="_blank"
                              aria-label={`Open ${course.title} public page`}
                              className="grid h-8 w-8 place-items-center rounded-md border border-input hover:bg-accent"
                              to="/training/$slug"
                              params={{ slug: course.slug }}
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
