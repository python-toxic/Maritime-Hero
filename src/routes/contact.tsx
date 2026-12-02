import { createFileRoute, Link, useSearch } from "@tanstack/react-router";
import { useEffect, useRef, useState, type FormEvent } from "react";
import {
  ArrowUpRight,
  CheckCircle2,
  CircleAlert,
  LoaderCircle,
  Mail,
  MapPin,
  Phone,
  Send,
} from "lucide-react";
import { PublicPage } from "@/features/public/PublicPage";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: "Contact SOS India" },
      {
        name: "description",
        content:
          "Tell SOS India what you need help with. Contact our maritime team about vessels, yards, training, and more.",
      },
    ],
  }),
  component: ContactPage,
});

type ContactValues = {
  name: string;
  email: string;
  phone: string;
  organization: string;
  message: string;
  website: string;
};

type FieldName = "name" | "email" | "message";
type FieldErrors = Partial<Record<FieldName, string>>;

const initialValues: ContactValues = {
  name: "",
  email: "",
  phone: "",
  organization: "",
  message: "",
  website: "",
};

const fieldClass =
  "mt-2 block min-h-12 w-full rounded-md border border-slate-300 bg-white px-3.5 py-3 text-[15px] text-[#102544] shadow-sm outline-none transition placeholder:text-slate-400 focus:border-sky-700 focus:ring-2 focus:ring-sky-700/20";

function ContactPage() {
  const search = useSearch({ strict: false }) as { subject?: string };
  const subject = typeof search.subject === "string" ? search.subject.trim() : "";
  const [values, setValues] = useState<ContactValues>(() => ({
    ...initialValues,
    message: subject ? `Hello SOS India,\n\nI’d like to discuss ${subject}.\n\n` : "",
  }));
  const [errors, setErrors] = useState<FieldErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState<{ kind: "success" | "error"; message: string } | null>(null);
  const nameRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const messageRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (!subject) return;
    setValues((current) => ({
      ...current,
      message: current.message || `Hello SOS India,\n\nI’d like to discuss ${subject}.\n\n`,
    }));
  }, [subject]);

  function updateValue(field: keyof ContactValues, value: string) {
    setValues((current) => ({ ...current, [field]: value }));
    if (field === "name" || field === "email" || field === "message") {
      setErrors((current) => ({ ...current, [field]: undefined }));
    }
    if (status?.kind === "error") setStatus(null);
  }

  function validate(): FieldErrors {
    const next: FieldErrors = {};
    if (!values.name.trim()) next.name = "Enter your name.";
    if (!values.email.trim()) {
      next.email = "Enter your email address.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) {
      next.email = "Enter an email address in the correct format, like name@example.com.";
    }
    if (!values.message.trim()) next.message = "Tell us a little about what you need.";
    return next;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors = validate();
    setErrors(nextErrors);
    setStatus(null);

    const firstInvalid = Object.keys(nextErrors)[0] as FieldName | undefined;
    if (firstInvalid) {
      const refs = { name: nameRef, email: emailRef, message: messageRef };
      refs[firstInvalid].current?.focus();
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch("/api/contact.php", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          name: values.name,
          email: values.email,
          phone: values.phone,
          organization: values.organization,
          message: values.message,
          website: values.website,
        }),
      });
      const raw = await response.text();
      let result: { success?: boolean; message?: string; error?: string };
      try {
        result = raw
          ? (JSON.parse(raw) as { success?: boolean; message?: string; error?: string })
          : {};
      } catch {
        throw new Error(
          "The message service returned an invalid response. Please try again or contact us by phone or email.",
        );
      }
      if (!response.ok || !result.success) {
        throw new Error(
          result.error || result.message || "Your message could not be sent. Please try again.",
        );
      }

      setStatus({
        kind: "success",
        message:
          result.message || "Your message has been sent. The SOS India team will be in touch.",
      });
      setValues(initialValues);
      setErrors({});
    } catch (error) {
      setStatus({
        kind: "error",
        message:
          error instanceof Error && error.message !== "Failed to fetch"
            ? error.message
            : "We couldn’t reach the message service. Please try again or contact us by phone or email.",
      });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <PublicPage
      eyebrow="Contact SOS India"
      title="Let’s start with what you need."
      intro="Fleet owner, yard owner, captain, worker, or simply exploring your options — tell us a little about it and our team will help with the next step."
    >
      <div className="grid items-start gap-7 lg:grid-cols-[minmax(0,1.35fr)_minmax(17rem,0.75fr)] lg:gap-10">
        <section
          className="rounded-xl border border-slate-200 bg-white p-5 shadow-[0_12px_36px_-26px_rgba(16,37,68,0.4)] sm:p-8 lg:p-9"
          aria-labelledby="enquiry-heading"
        >
          <div className="max-w-2xl">
            <p className="text-sm font-semibold text-sky-800">Enquiry form</p>
            <h2
              id="enquiry-heading"
              className="mt-2 font-serif text-3xl leading-tight tracking-tight text-[#102544] sm:text-[2.1rem]"
            >
              How can we help?
            </h2>
            <p className="mt-3 text-sm leading-6 text-slate-600">
              Share the details that matter to you. A few sentences are plenty to get the
              conversation started.
            </p>
          </div>

          <form className="mt-7 space-y-5" onSubmit={handleSubmit} noValidate>
            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor="contact-name" className="text-sm font-medium text-[#102544]">
                  Name <span className="text-rose-700">(required)</span>
                </label>
                <input
                  ref={nameRef}
                  id="contact-name"
                  name="name"
                  autoComplete="name"
                  maxLength={120}
                  className={`${fieldClass} ${errors.name ? "border-rose-700 focus:border-rose-700 focus:ring-rose-700/20" : ""}`}
                  placeholder="Your name"
                  value={values.name}
                  onChange={(event) => updateValue("name", event.target.value)}
                  aria-invalid={Boolean(errors.name)}
                  aria-describedby={errors.name ? "contact-name-error" : undefined}
                />
                {errors.name && <FieldError id="contact-name-error">{errors.name}</FieldError>}
              </div>
              <div>
                <label htmlFor="contact-email" className="text-sm font-medium text-[#102544]">
                  Email <span className="text-rose-700">(required)</span>
                </label>
                <input
                  ref={emailRef}
                  id="contact-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  inputMode="email"
                  maxLength={254}
                  className={`${fieldClass} ${errors.email ? "border-rose-700 focus:border-rose-700 focus:ring-rose-700/20" : ""}`}
                  placeholder="you@company.com"
                  value={values.email}
                  onChange={(event) => updateValue("email", event.target.value)}
                  aria-invalid={Boolean(errors.email)}
                  aria-describedby={errors.email ? "contact-email-error" : undefined}
                />
                {errors.email && <FieldError id="contact-email-error">{errors.email}</FieldError>}
              </div>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor="contact-phone" className="text-sm font-medium text-[#102544]">
                  Phone or WhatsApp <span className="text-slate-500">(optional)</span>
                </label>
                <input
                  id="contact-phone"
                  name="phone"
                  type="tel"
                  autoComplete="tel"
                  maxLength={60}
                  className={fieldClass}
                  placeholder="Include your country code"
                  value={values.phone}
                  onChange={(event) => updateValue("phone", event.target.value)}
                />
              </div>
              <div>
                <label
                  htmlFor="contact-organization"
                  className="text-sm font-medium text-[#102544]"
                >
                  Company or vessel/facility <span className="text-slate-500">(optional)</span>
                </label>
                <input
                  id="contact-organization"
                  name="organization"
                  autoComplete="organization"
                  maxLength={160}
                  className={fieldClass}
                  placeholder="Company, vessel, yard, or facility"
                  value={values.organization}
                  onChange={(event) => updateValue("organization", event.target.value)}
                />
              </div>
            </div>

            <div>
              <div className="flex items-baseline justify-between gap-3">
                <label htmlFor="contact-message" className="text-sm font-medium text-[#102544]">
                  Message <span className="text-rose-700">(required)</span>
                </label>
                <span className="text-xs text-slate-500">{values.message.length}/5000</span>
              </div>
              <textarea
                ref={messageRef}
                id="contact-message"
                name="message"
                rows={6}
                maxLength={5000}
                className={`${fieldClass} min-h-36 resize-y leading-6 ${errors.message ? "border-rose-700 focus:border-rose-700 focus:ring-rose-700/20" : ""}`}
                placeholder="What are you looking to do, and how can we help?"
                value={values.message}
                onChange={(event) => updateValue("message", event.target.value)}
                aria-invalid={Boolean(errors.message)}
                aria-describedby={errors.message ? "contact-message-error" : "contact-message-hint"}
              />
              <p
                id={errors.message ? undefined : "contact-message-hint"}
                className="mt-2 text-xs leading-5 text-slate-500"
              >
                A short description is enough. You can include a timeframe or any useful vessel or
                facility details.
              </p>
              {errors.message && (
                <FieldError id="contact-message-error">{errors.message}</FieldError>
              )}
            </div>

            <div
              className="absolute -left-[10000px] top-auto h-px w-px overflow-hidden"
              aria-hidden="true"
            >
              <label htmlFor="contact-website">Leave this field blank</label>
              <input
                id="contact-website"
                name="website"
                type="text"
                tabIndex={-1}
                autoComplete="off"
                value={values.website}
                onChange={(event) => updateValue("website", event.target.value)}
              />
            </div>

            {status && (
              <div
                className={`flex gap-3 rounded-md border px-4 py-3 text-sm leading-6 ${status.kind === "success" ? "border-emerald-200 bg-emerald-50 text-emerald-900" : "border-rose-200 bg-rose-50 text-rose-900"}`}
                role={status.kind === "success" ? "status" : "alert"}
                aria-live={status.kind === "success" ? "polite" : "assertive"}
              >
                {status.kind === "success" ? (
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
                ) : (
                  <CircleAlert className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
                )}
                <p>{status.message}</p>
              </div>
            )}

            <div className="flex flex-col gap-3 border-t border-slate-200 pt-5 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-xs leading-5 text-slate-500">
                We’ll use your details only to respond to this enquiry.
              </p>
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-md bg-[#102544] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#193656] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-700 focus-visible:ring-offset-2 disabled:cursor-wait disabled:opacity-70"
              >
                {submitting ? (
                  <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" />
                ) : (
                  <Send className="h-4 w-4" aria-hidden="true" />
                )}
                {submitting ? "Sending…" : "Send enquiry"}
              </button>
            </div>
          </form>
        </section>

        <aside className="space-y-5 lg:pt-1" aria-label="Contact details and offices">
          <section className="overflow-hidden rounded-xl bg-[#102544] text-white">
            <div className="p-6 sm:p-7">
              <p className="text-sm font-semibold text-sky-200">Prefer a direct conversation?</p>
              <h2 className="mt-2 font-serif text-2xl leading-tight">Reach our team.</h2>
              <p className="mt-3 text-sm leading-6 text-slate-200">
                We’re happy to talk through your vessel, yard, training, or service needs.
              </p>
            </div>
            <div className="border-t border-white/15 px-6 py-2 sm:px-7">
              <a
                href="tel:+918356929017"
                className="flex min-h-12 items-center gap-3 text-sm font-medium text-white transition-colors hover:text-sky-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300"
              >
                <Phone className="h-4 w-4 shrink-0 text-sky-200" aria-hidden="true" /> +91 83569
                29017
                <ArrowUpRight className="ml-auto h-4 w-4" aria-hidden="true" />
              </a>
              <a
                href="mailto:info@sosindi.com"
                className="flex min-h-12 items-center gap-3 border-t border-white/15 text-sm font-medium text-white transition-colors hover:text-sky-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300"
              >
                <Mail className="h-4 w-4 shrink-0 text-sky-200" aria-hidden="true" />{" "}
                info@sosindi.com
                <ArrowUpRight className="ml-auto h-4 w-4" aria-hidden="true" />
              </a>
            </div>
          </section>

          <section
            aria-labelledby="offices-heading"
            className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6"
          >
            <h2 id="offices-heading" className="text-base font-semibold text-[#102544]">
              Our offices
            </h2>
            <div className="mt-4 divide-y divide-slate-200">
              <Office title="Head office">
                Office No. G-05, Plot No. 53, Punit Tower-2, Sector 11, CBD Belapur, Navi Mumbai,
                Maharashtra 400614, India.
              </Office>
              <Office title="Regional office">
                303, Victoria Prime Building, Kaliyabid, Bhavnagar, Gujarat 364002.
              </Office>
              <Office title="Training centre">
                1008, Trapaj, near Alang, Bhavnagar, Gujarat 364150.
              </Office>
            </div>
          </section>

          <p className="px-1 text-sm leading-6 text-slate-600">
            Still exploring? Browse our{" "}
            <Link
              to="/services"
              className="font-medium text-sky-800 underline decoration-sky-300 underline-offset-4 hover:text-sky-950"
            >
              services
            </Link>{" "}
            or{" "}
            <Link
              to="/training"
              className="font-medium text-sky-800 underline decoration-sky-300 underline-offset-4 hover:text-sky-950"
            >
              training topics
            </Link>
            .
          </p>
        </aside>
      </div>
    </PublicPage>
  );
}

function FieldError({ id, children }: { id: string; children: string }) {
  return (
    <p id={id} className="mt-2 text-sm leading-5 text-rose-800" role="alert">
      {children}
    </p>
  );
}

function Office({ title, children }: { title: string; children: string }) {
  return (
    <article className="flex gap-3 py-4 first:pt-0 last:pb-0">
      <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-sky-800" aria-hidden="true" />
      <div>
        <h3 className="text-sm font-semibold text-[#102544]">{title}</h3>
        <p className="mt-1.5 text-sm leading-6 text-slate-600">{children}</p>
      </div>
    </article>
  );
}
