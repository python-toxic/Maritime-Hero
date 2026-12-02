import { useState, type FormEvent, type ReactNode } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, Eye, ImagePlus, Plus, Trash2 } from "lucide-react";
import { type Service } from "@/features/public/services";
import { AdminPageHeader } from "@/features/admin/components/AdminPageHeader";
import fetchApi from "@/lib/api";

type ServiceDraft = Omit<Service, "id" | "slug">;

const EMPTY_SERVICE: ServiceDraft = {
  title: "",
  short_description: "",
  summary: "",
  focus: [""],
  service_group: "",
  image_url: "",
  status: "draft",
  show_on_home: false,
  sort_order: 0,
};

const inputClass =
  "w-full rounded-md border border-input bg-background px-3 text-sm text-foreground outline-none transition focus-visible:ring-2 focus-visible:ring-ring";

export function ServiceForm({ service }: { service?: Service }) {
  const [form, setForm] = useState<ServiceDraft>(() =>
    service
      ? {
          title: service.title,
          short_description: service.short_description,
          summary: service.summary,
          focus: [...service.focus],
          service_group: service.service_group,
          image_url: service.image_url,
          status: service.status,
          show_on_home: Boolean(service.show_on_home),
          sort_order: Number(service.sort_order ?? 0),
        }
      : { ...EMPTY_SERVICE, focus: [""] },
  );
  const [busy, setBusy] = useState(false);
  const [savingStatus, setSavingStatus] = useState<Service["status"] | null>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const isEditing = Boolean(service);

  const update = <K extends keyof ServiceDraft>(key: K, value: ServiceDraft[K]) =>
    setForm((current) => ({ ...current, [key]: value }));

  async function save(status: Service["status"]) {
    setBusy(true);
    setSavingStatus(status);
    setError("");
    try {
      const response = await fetchApi(
        `/services/index.php${isEditing ? `?id=${service?.id}` : ""}`,
        {
          method: isEditing ? "PUT" : "POST",
          body: JSON.stringify({
            ...form,
            focus: form.focus.map((item) => item.trim()).filter(Boolean),
            show_on_home: Boolean(form.show_on_home),
            sort_order: Math.max(0, Number(form.sort_order) || 0),
            status,
          }),
        },
      );
      if (!response.success)
        throw new Error(response.message || "Could not save service. Please try again.");
      await queryClient.invalidateQueries({ queryKey: ["services"], refetchType: "all" });
      await navigate({ to: "/admin/services" });
    } catch (saveError) {
      const message =
        saveError instanceof Error
          ? saveError.message
          : "Could not save service. Please try again.";
      setError(
        /<!doctype|<html/i.test(message)
          ? "The Services API is returning a web page. Confirm that /api/services/index.php is installed on the server."
          : message,
      );
    } finally {
      setBusy(false);
      setSavingStatus(null);
    }
  }

  async function upload(file?: File) {
    if (!file) return;
    setUploading(true);
    setError("");
    try {
      const body = new FormData();
      body.append("file", file);
      const apiBase = import.meta.env.VITE_API_URL || "/api";
      const response = await fetch(`${apiBase}/services/upload.php`, {
        method: "POST",
        credentials: "include",
        body,
      });
      const raw = await response.text();
      let result: { success?: boolean; error?: string; url?: string };
      try {
        result = raw
          ? (JSON.parse(raw) as { success?: boolean; error?: string; url?: string })
          : {};
      } catch {
        throw new Error(
          "The image upload service is unavailable. Check that /api/services/upload.php is installed.",
        );
      }
      if (!response.ok || !result.success || !result.url)
        throw new Error(result.error || "Image upload failed. Please try again.");
      update("image_url", result.url);
    } catch (uploadError) {
      setError(
        uploadError instanceof Error
          ? uploadError.message
          : "Image upload failed. Please try again.",
      );
    } finally {
      setUploading(false);
    }
  }

  function submitForm(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const submitter = (event.nativeEvent as SubmitEvent).submitter;
    void save(submitter?.getAttribute("value") === "published" ? "published" : "draft");
  }

  return (
    <div className="max-w-6xl">
      <Link
        to="/admin/services"
        className="mb-5 inline-flex items-center gap-2 text-sm font-medium text-muted-foreground transition hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" /> Services
      </Link>
      <AdminPageHeader
        title={isEditing ? "Edit service" : "Create service"}
        description="Shape the service page visitors will use to understand your support."
        action={
          service?.status === "published" ? (
            <Link
              to="/services/$slug"
              params={{ slug: service.slug }}
              target="_blank"
              className="inline-flex h-10 items-center gap-2 rounded-md border border-input bg-background px-3 text-sm font-medium text-foreground hover:bg-accent"
            >
              <Eye className="h-4 w-4" /> Preview page
            </Link>
          ) : undefined
        }
      />

      <form
        onSubmit={submitForm}
        className="mt-6 grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_320px]"
      >
        <div className="space-y-5">
          <section className="rounded-lg border border-border bg-background p-5 sm:p-6">
            <SectionTitle
              title="Page content"
              description="Write the core information shown on the service page."
            />
            <div className="mt-5 grid gap-5">
              <Field label="Service name" hint="Use the name visitors will recognize.">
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
                hint="A concise introduction used on service cards and near the page title."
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
                label="About this service"
                hint="Explain what the service covers and who it supports."
              >
                <textarea
                  required
                  maxLength={10000}
                  rows={7}
                  className={`${inputClass} py-3 leading-6`}
                  value={form.summary}
                  onChange={(event) => update("summary", event.target.value)}
                />
              </Field>
            </div>
          </section>

          <section className="rounded-lg border border-border bg-background p-5 sm:p-6">
            <div className="flex items-start justify-between gap-4">
              <SectionTitle
                title="Areas of support"
                description="Each item appears as a separate point on the public page."
              />
              <button
                type="button"
                onClick={() => update("focus", [...form.focus, ""])}
                className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-md border border-input bg-background px-3 text-sm font-medium hover:bg-accent"
              >
                <Plus className="h-4 w-4" /> Add item
              </button>
            </div>
            <div className="mt-5 space-y-2.5">
              {form.focus.map((item, index) => (
                <div key={index} className="flex gap-2">
                  <input
                    aria-label={`Support item ${index + 1}`}
                    maxLength={500}
                    className={`${inputClass} h-10`}
                    placeholder="Describe an area of support"
                    value={item}
                    onChange={(event) =>
                      update(
                        "focus",
                        form.focus.map((value, itemIndex) =>
                          itemIndex === index ? event.target.value : value,
                        ),
                      )
                    }
                  />
                  <button
                    type="button"
                    aria-label={`Remove support item ${index + 1}`}
                    disabled={form.focus.length === 1}
                    onClick={() =>
                      update(
                        "focus",
                        form.focus.filter((_, itemIndex) => itemIndex !== index),
                      )
                    }
                    className="grid h-10 w-10 shrink-0 place-items-center rounded-md border border-input text-muted-foreground hover:bg-destructive/10 hover:text-destructive disabled:opacity-40"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          </section>
        </div>

        <aside className="space-y-5 lg:sticky lg:top-6">
          <section className="rounded-lg border border-border bg-background p-5">
            <SectionTitle
              title="Service image"
              description="Used on the catalogue card and service page."
            />
            {form.image_url ? (
              <img
                src={form.image_url}
                alt="Service preview"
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
          </section>

          <section className="rounded-lg border border-border bg-background p-5">
            <SectionTitle
              title="Catalogue placement"
              description="Choose where this service appears."
            />
            <Field label="Service group">
              <input
                required
                maxLength={190}
                placeholder="For example, Vessel operations"
                className={`${inputClass} h-10`}
                value={form.service_group}
                onChange={(event) => update("service_group", event.target.value)}
              />
            </Field>
            <label className="mt-4 flex cursor-pointer items-start gap-3 rounded-md border border-border p-3">
              <input
                type="checkbox"
                checked={Boolean(form.show_on_home)}
                onChange={(event) => update("show_on_home", event.target.checked)}
                className="mt-0.5 h-4 w-4 accent-[#174b8c]"
              />
              <span>
                <span className="block text-sm font-medium">Feature on homepage</span>
                <span className="mt-1 block text-xs leading-5 text-muted-foreground">
                  Show this service in the homepage Services section.
                </span>
              </span>
            </label>
            <Field
              label="Display order"
              hint="Lower numbers appear earlier. Services with the same number keep their saved order."
            >
              <input
                type="number"
                min="0"
                step="1"
                className={`${inputClass} mt-2 h-10`}
                value={form.sort_order ?? 0}
                onChange={(event) =>
                  update("sort_order", Math.max(0, Number(event.target.value) || 0))
                }
              />
            </Field>
          </section>

          <section className="rounded-lg border border-border bg-background p-5">
            <SectionTitle
              title="Publishing"
              description="Services publish directly; there is no review queue."
            />
            <div className="mt-4 grid gap-2">
              <button
                disabled={busy || uploading}
                type="submit"
                value="published"
                className="inline-flex h-11 items-center justify-center rounded-md bg-primary px-4 text-sm font-semibold text-primary-foreground transition hover:bg-primary/90 disabled:cursor-wait disabled:opacity-60"
              >
                {savingStatus === "published"
                  ? "Publishing…"
                  : service?.status === "published"
                    ? "Save and publish"
                    : "Publish service"}
              </button>
              <button
                disabled={busy || uploading}
                type="submit"
                value="draft"
                className="h-10 rounded-md border border-input bg-background px-4 text-sm font-medium text-foreground transition hover:bg-accent disabled:cursor-wait disabled:opacity-60"
              >
                {savingStatus === "draft" ? "Saving draft…" : "Save draft"}
              </button>
              <Link
                to="/admin/services"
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
