import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, BookOpen, Clock3, MonitorPlay } from "lucide-react";
import { useEffect } from "react";
import { courseImageUrl, useCourses } from "@/features/public/courses";
import { PrimaryAction, PublicPage } from "@/features/public/PublicPage";

export const Route = createFileRoute("/training/$slug")({
  head: () => ({
    meta: [
      { title: "Course — SOS India" },
      { name: "description", content: "Explore maritime safety training from SOS India." },
    ],
  }),
  component: CourseDetails,
});

function CourseDetails() {
  const { slug } = Route.useParams();
  const { data: courses = [], isLoading } = useCourses();
  const course = courses.find((item) => item.slug === slug && item.status === "published");

  useEffect(() => {
    if (course) document.title = `${course.title} — SOS India`;
  }, [course]);

  if (isLoading) {
    return (
      <PublicPage eyebrow="Training" title="Loading course" intro="Please wait while course details load.">
        <p className="text-sm text-slate-600" role="status">Loading course details…</p>
      </PublicPage>
    );
  }

  if (!course) {
    return (
      <PublicPage eyebrow="Training" title="Course not found" intro="This course may have moved or is no longer available.">
        <Link to="/training" className="inline-flex min-h-11 items-center gap-2 font-semibold text-[#174b8c] underline-offset-4 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#174b8c]">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Browse all courses
        </Link>
      </PublicPage>
    );
  }

  const courseFacts = [
    course.delivery_format && { label: "Delivery format", value: course.delivery_format, icon: MonitorPlay },
    course.duration && { label: "Duration", value: course.duration, icon: Clock3 },
  ].filter((fact): fact is { label: string; value: string; icon: typeof MonitorPlay } => Boolean(fact));

  return (
    <div className="min-h-[70vh] bg-[#f3f6f8] text-[#102544]">
      <header className="bg-white px-5 pb-12 pt-8 sm:px-8 sm:pb-16 sm:pt-10 lg:px-[8vw] lg:pb-20">
        <div className="mx-auto max-w-6xl">
          <nav aria-label="Breadcrumb" className="mb-9 flex flex-wrap items-center gap-2 text-sm text-slate-500">
            <Link to="/" className="hover:text-[#174b8c] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#174b8c]">Home</Link>
            <span aria-hidden="true">/</span>
            <Link to="/training" className="hover:text-[#174b8c] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#174b8c]">Training</Link>
            <span aria-hidden="true">/</span>
            <span aria-current="page" className="text-[#102544]">{course.title}</span>
          </nav>

          <div className="grid items-center gap-9 lg:grid-cols-[0.9fr_1.1fr] lg:gap-14">
            <div>
              <p className="text-sm font-medium text-[#174b8c]">{course.course_group}</p>
              <h1 className="mt-4 max-w-2xl font-serif text-[clamp(2.7rem,5vw,4.8rem)] leading-[1.02] tracking-[-0.04em]">
                {course.title}
              </h1>
              <p className="mt-5 max-w-xl text-base leading-7 text-[#526988] sm:text-lg sm:leading-8">
                {course.short_description}
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-4">
                <PrimaryAction to={`/contact?subject=${encodeURIComponent(course.title)}`}>Ask about this course</PrimaryAction>
                <Link to="/training" className="inline-flex min-h-11 items-center gap-2 px-1 text-sm font-semibold text-[#174b8c] hover:text-[#102544] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#174b8c]">
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" /> All courses
                </Link>
              </div>
            </div>

            {course.image_url ? (
              <figure className="relative aspect-[1.32] overflow-hidden bg-[#dce5ec] lg:aspect-[1.28]">
                <img
                  src={courseImageUrl(course.image_url)}
                  alt={course.image_alt || course.title}
                  fetchPriority="high"
                  decoding="async"
                  className="h-full w-full object-cover"
                />
                <figcaption className="absolute bottom-0 left-0 bg-white/95 px-4 py-3 text-sm font-medium text-[#102544] sm:px-5">
                  {course.title}
                </figcaption>
              </figure>
            ) : (
              <div className="flex aspect-[1.32] items-end bg-[#e6edf2] p-6 text-sm text-[#526988] lg:aspect-[1.28]">
                SOS India maritime training
              </div>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-5 py-12 sm:px-8 sm:py-16">
        <div className="grid gap-12 lg:grid-cols-[minmax(0,1.15fr)_minmax(260px,0.65fr)] lg:gap-20">
          <section aria-labelledby="course-overview">
            <p className="text-sm font-medium text-[#174b8c]">Course overview</p>
            <h2 id="course-overview" className="mt-2 font-serif text-2xl tracking-[-0.02em] sm:text-3xl">About this course</h2>
            <div className="mt-5 max-w-[68ch] whitespace-pre-line text-[15px] leading-7 text-[#526988] sm:text-base sm:leading-8">
              {course.content}
            </div>
          </section>

          {courseFacts.length > 0 && (
            <aside aria-label="Course information" className="h-fit border-y border-[#cbd5df] py-5">
              <h2 className="font-serif text-xl tracking-[-0.02em]">Course information</h2>
              <dl className="mt-4 divide-y divide-[#dce3e9]">
                {courseFacts.map(({ label, value, icon: Icon }) => (
                  <div key={label} className="flex items-start gap-3 py-4 first:pt-2 last:pb-2">
                    <Icon aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-[#174b8c]" />
                    <div>
                      <dt className="text-xs font-medium text-slate-500">{label}</dt>
                      <dd className="mt-1 text-sm leading-6 text-[#344a64]">{value}</dd>
                    </div>
                  </div>
                ))}
              </dl>
            </aside>
          )}
        </div>

        <section className="mt-14 flex flex-col items-start justify-between gap-6 border-y border-[#cbd5df] py-8 sm:mt-20 sm:flex-row sm:items-center sm:py-10">
          <div>
            <h2 className="font-serif text-2xl tracking-[-0.02em] sm:text-3xl">Bring this training to your team</h2>
            <p className="mt-2 max-w-xl text-sm leading-6 text-[#526988] sm:text-base">
              Tell us about your crew or organisation and we’ll discuss the right training arrangement.
            </p>
          </div>
          <PrimaryAction to={`/contact?subject=${encodeURIComponent(course.title)}`}>Ask about this course</PrimaryAction>
        </section>

        <Link to="/training" className="mt-8 inline-flex items-center gap-2 text-sm font-semibold text-[#174b8c] hover:text-[#102544] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#174b8c]">
          Browse all courses <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </main>
    </div>
  );
}
