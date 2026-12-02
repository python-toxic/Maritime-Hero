import { useState, type FormEvent, type ReactNode } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, Eye, ImagePlus } from "lucide-react";
import { AdminPageHeader } from "@/features/admin/components/AdminPageHeader";
import { courseImageUrl, type Course } from "@/features/public/courses";
import fetchApi from "@/lib/api";

type Draft = Omit<Course, "id" | "slug">;
const blank: Draft = {
  title: "",
  short_description: "",
  content: "",
  image_url: "",
  image_alt: "",
  course_group: "General",
  delivery_format: "",
  duration: "",
  status: "draft",
  show_on_home: false,
  sort_order: 0,
};
const inputClass =
  "w-full rounded-md border border-input bg-background px-3 text-sm text-foreground outline-none transition focus-visible:ring-2 focus-visible:ring-ring";

export function CourseForm({ course }: { course?: Course }) {
  const [form, setForm] = useState<Draft>(
    course ? { ...course, show_on_home: Boolean(course.show_on_home) } : { ...blank },
  );
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [savingStatus, setSavingStatus] = useState<Course["status"] | null>(null);
  const [uploading, setUploading] = useState(false);
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const update = <K extends keyof Draft>(key: K, value: Draft[K]) =>
    setForm((old) => ({ ...old, [key]: value }));

  async function upload(file?: File) {
    if (!file) return;
    setUploading(true);
    setError("");
    try {
      const body = new FormData();
      body.append("file", file);
      const base = import.meta.env.VITE_API_URL || "/api";
      const response = await fetch(`${base}/courses/upload.php`, {
        method: "POST",
        credentials: "include",
        body,
      });
      const data = (await response.json()) as { success?: boolean; url?: string; error?: string };
      if (!response.ok || !data.success || !data.url)
        throw new Error(data.error || "Image upload failed.");
      update("image_url", data.url);
    } catch (uploadError) {
      setError(uploadError instanceof Error ? uploadError.message : "Image upload failed.");
    } finally {
      setUploading(false);
    }
  }

  async function save(status: Course["status"]) {
    setBusy(true);
    setSavingStatus(status);
    setError("");
    try {
      const result = await fetchApi(`/courses/index.php${course ? `?id=${course.id}` : ""}`, {
        method: course ? "PUT" : "POST",
        body: JSON.stringify({
          ...form,
          show_on_home: Boolean(form.show_on_home),
          sort_order: Math.max(0, Number(form.sort_order) || 0),
          status,
        }),
      });
      if (!result.success) throw new Error(result.message || "Could not save course.");
      await queryClient.invalidateQueries({ queryKey: ["courses"], refetchType: "all" });
      await navigate({ to: "/admin/courses" });
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "Could not save course.");
    } finally {
      setBusy(false);
      setSavingStatus(null);
    }
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const submitter = (event.nativeEvent as SubmitEvent).submitter;
    void save(submitter?.getAttribute("value") === "published" ? "published" : "draft");
  }

  return (
    <div className="mx-auto max-w-6xl">
      <Link
        to="/admin/courses"
        className="mb-5 inline-flex items-center gap-2 text-sm font-medium text-muted-foreground transition hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" /> Courses
      </Link>
      <AdminPageHeader
        title={course ? "Edit course" : "Create course"}
        description="Add a course to the training catalogue. Admins and managers can publish directly."
        action={
          course?.status === "published" ? (
            <Link
              to="/training/$slug"
              params={{ slug: course.slug }}
              target="_blank"
              className="inline-flex h-10 items-center gap-2 rounded-md border border-input bg-background px-3 text-sm font-medium text-foreground hover:bg-accent"
            >
              <Eye className="h-4 w-4" /> Preview course
            </Link>
          ) : undefined
        }
      />

      <form
        onSubmit={submit}
        className="mt-6 grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_320px]"
      >
        <div className="space-y-5">
          <section className="rounded-lg border border-border bg-background p-5 sm:p-6">
            <SectionTitle
              title="Course content"
              description="This information appears on the course page and catalogue cards."
            />
            <div className="mt-5 grid gap-5">
              <Field label="Course title">
                <input
                  required
                  maxLength={255}
                  className={`${inputClass} h-11`}
                  value={form.title}
                  onChange={(event) => update("title", event.target.value)}
                />
              </Field>
              <Field
                label="Short description"
                hint="Keep this concise; it appears beside the course title and on course cards."
              >
                <textarea
                  required
                  maxLength={1000}
                  rows={3}
                  className={`${inputClass} py-3 leading-6`}
                  value={form.short_description}
                  onChange={(event) => update("short_description", event.target.value)}
                />
              </Field>
              <Field
                label="Course details"
                hint="Use plain text with paragraphs. Avoid promises about certification or assessment unless confirmed."
              >
                <textarea
                  required
                  maxLength={30000}
                  rows={12}
                  className={`${inputClass} min-h-64 py-3 leading-6`}
                  value={form.content}
                  onChange={(event) => update("content", event.target.value)}
                />
              </Field>
            </div>
          </section>

          <section className="rounded-lg border border-border bg-background p-5 sm:p-6">
            <SectionTitle
              title="Course information"
              description="Add the category and practical details visitors need to compare courses."
            />
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <Field label="Category">
                <input
                  required
                  maxLength={190}
                  className={`${inputClass} h-10`}
                  value={form.course_group}
                  onChange={(event) => update("course_group", event.target.value)}
                />
              </Field>
              <Field label="Delivery format" hint="Optional">
                <input
                  maxLength={190}
                  placeholder="For example, classroom or onboard"
                  className={`${inputClass} h-10`}
                  value={form.delivery_format}
                  onChange={(event) => update("delivery_format", event.target.value)}
                />
              </Field>
              <Field label="Duration" hint="Optional">
                <input
                  maxLength={190}
                  placeholder="For example, one day"
                  className={`${inputClass} h-10`}
                  value={form.duration}
                  onChange={(event) => update("duration", event.target.value)}
                />
              </Field>
              <Field
                label="Catalogue order"
                hint="Lower numbers appear first. Duplicate numbers are allowed; ties use course ID order (older course first)."
              >
                <input
                  type="number"
                  min="0"
                  step="1"
                  className={`${inputClass} h-10`}
                  value={form.sort_order}
                  onChange={(event) =>
                    update("sort_order", Math.max(0, Number(event.target.value) || 0))
                  }
                />
              </Field>
            </div>
          </section>
        </div>

        <aside className="space-y-5 lg:sticky lg:top-6">
          <section className="rounded-lg border border-border bg-background p-5">
            <SectionTitle
              title="Course image"
              description="Choose an image that clearly represents this training topic."
            />
            {form.image_url ? (
              <img
                src={courseImageUrl(form.image_url)}
                alt={form.image_alt || "Course preview"}
                className="mt-4 aspect-[1.55] w-full rounded-md bg-muted object-cover"
              />
            ) : (
              <div className="mt-4 grid aspect-[1.55] place-items-center rounded-md border border-dashed border-border bg-muted/40 text-center text-sm text-muted-foreground">
                <div>
                  <ImagePlus className="mx-auto mb-2 h-6 w-6" />
                  No image selected
                </div>
              </div>
            )}
            <label className="mt-4 grid gap-2 text-sm font-medium">
              <span>{form.image_url ? "Replace image" : "Upload image"}</span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                onChange={(event) => void upload(event.target.files?.[0])}
                className="block w-full text-xs text-muted-foreground file:mr-3 file:rounded-md file:border file:border-input file:bg-background file:px-3 file:py-2 file:text-xs file:font-medium file:text-foreground"
              />
              <span className="text-xs font-normal leading-5 text-muted-foreground">
                JPG, PNG, WEBP, or GIF. Maximum 5 MB.
              </span>
            </label>
            <Field
              label="Image description"
              hint="Describe meaningful information in the image for visitors using assistive technology."
            >
              <input
                maxLength={500}
                className={`${inputClass} mt-2 h-10`}
                value={form.image_alt}
                onChange={(event) => update("image_alt", event.target.value)}
              />
            </Field>
          </section>

          <section className="rounded-lg border border-border bg-background p-5">
            <SectionTitle
              title="Homepage placement"
              description="Choose whether this course is featured in the homepage training section."
            />
            <label className="mt-4 flex cursor-pointer items-start gap-3 rounded-md border border-border p-3">
              <input
                type="checkbox"
                checked={Boolean(form.show_on_home)}
                onChange={(event) => update("show_on_home", event.target.checked)}
                className="mt-0.5 h-4 w-4 accent-[#174b8c]"
              />
              <span>
                <span className="block text-sm font-medium">Show on homepage</span>
                <span className="mt-1 block text-xs leading-5 text-muted-foreground">
                  Only published courses appear in the homepage training section.
                </span>
              </span>
            </label>
          </section>

          <section className="rounded-lg border border-border bg-background p-5">
            <SectionTitle
              title="Publishing"
              description="Courses publish directly; there is no review or scheduling flow."
            />
            <div className="mt-4 grid gap-2">
              <button
                disabled={busy || uploading}
                value="published"
                className="h-11 rounded-md bg-primary px-4 text-sm font-semibold text-primary-foreground transition hover:bg-primary/90 disabled:cursor-wait disabled:opacity-60"
              >
                {savingStatus === "published"
                  ? "Publishing…"
                  : course?.status === "published"
                    ? "Save and publish"
                    : "Publish course"}
              </button>
              <button
                disabled={busy || uploading}
                value="draft"
                className="h-10 rounded-md border border-input bg-background px-4 text-sm font-medium text-foreground transition hover:bg-accent disabled:cursor-wait disabled:opacity-60"
              >
                {savingStatus === "draft" ? "Saving draft…" : "Save draft"}
              </button>
              <Link
                to="/admin/courses"
                className="grid h-10 place-items-center text-sm text-muted-foreground hover:text-foreground"
              >
                Cancel
              </Link>
            </div>
            {error && (
              <p
                role="alert"
                className="mt-4 rounded-md border border-destructive/30 bg-destructive/5 px-3 py-2 text-sm text-destructive"
              >
                {error}
              </p>
            )}
          </section>
        </aside>
      </form>
    </div>
  );
}

function SectionTitle({ title, description }: { title: string; description: string }) {
  return (
    <div>
      <h2 className="text-base font-semibold text-foreground">{title}</h2>
      <p className="mt-1 text-sm leading-5 text-muted-foreground">{description}</p>
    </div>
  );
}

function Field({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <label className="grid gap-2 text-sm font-medium text-foreground">
      {label}
      {children}
      {hint && <span className="text-xs font-normal leading-5 text-muted-foreground">{hint}</span>}
    </label>
  );
}
