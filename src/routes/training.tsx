import { createFileRoute, Link, Outlet, useRouterState } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { courseImageUrl, useCourses } from "@/features/public/courses";
import { PrimaryAction, PublicPage } from "@/features/public/PublicPage";

export const Route = createFileRoute("/training")({
  head: () => ({ meta: [{ title: "Training and Courses — SOS India" }, { name: "description", content: "Explore maritime safety and hazardous-material awareness courses from SOS India." }] }),
  component: TrainingCatalogue,
});

function TrainingCatalogue() {
  const isCourseDetail = useRouterState({
    select: (state) => state.matches.some((match) => match.routeId === "/training/$slug"),
  });
  const { data = [], isLoading } = useCourses();
  const courses = data.filter((course) => course.status === "published").sort((a, b) => a.sort_order - b.sort_order);

  if (isCourseDetail) return <Outlet />;

  return <PublicPage eyebrow="Training" title="Build practical maritime safety knowledge" intro="Explore training for ship, shore, and ship-recycling teams, including IHM awareness, hazardous materials, fire safety, and emergency response.">
    {isLoading ? <p className="text-slate-600">Loading courses…</p> : courses.length ? <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {courses.map((course) => <Link key={course.id} to="/training/$slug" params={{ slug: course.slug }} className="group overflow-hidden rounded-xl border border-slate-200 bg-white transition hover:-translate-y-1 hover:shadow-lg">
        {course.image_url && <img className="h-48 w-full object-cover" src={courseImageUrl(course.image_url)} alt={course.image_alt} loading="lazy" />}
        <div className="p-5"><p className="text-xs font-semibold uppercase tracking-wider text-sky-700">{course.course_group}</p><h2 className="mt-2 text-xl font-semibold">{course.title}<ArrowRight className="ml-2 inline h-4 w-4 text-sky-700 transition group-hover:translate-x-1" /></h2><p className="mt-2 text-sm leading-6 text-slate-600">{course.short_description}</p>{(course.delivery_format || course.duration) && <p className="mt-4 text-xs text-slate-500">{[course.delivery_format, course.duration].filter(Boolean).join(" · ")}</p>}</div>
      </Link>)}
    </div> : <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center"><h2 className="text-xl font-semibold">Courses are being updated</h2><p className="mt-2 text-sm text-slate-600">Contact our team to discuss training for your crew or organisation.</p></div>}
    <div className="mt-10 rounded-xl bg-[#eaf0f6] p-6 sm:flex sm:items-center sm:justify-between sm:gap-6"><div><h2 className="text-xl font-semibold">Looking for training for your team?</h2><p className="mt-2 text-sm text-slate-600">Tell us what your crew or organisation needs.</p></div><div className="mt-4 sm:mt-0"><PrimaryAction to="/contact?subject=Training">Ask about a course</PrimaryAction></div></div>
  </PublicPage>;
}
