import { createFileRoute, Link } from "@tanstack/react-router";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { CourseForm } from "@/features/admin/components/CourseForm";
import { useCourses } from "@/features/public/courses";
export const Route = createFileRoute("/admin/courses/$id/edit")({ component: () => <ProtectedRoute requiredPermission="canManageCourses"><CourseEditor /></ProtectedRoute> });
function CourseEditor() {
  const { id } = Route.useParams(); const { data = [], isLoading, error } = useCourses(true); const course = data.find((item) => String(item.id) === id);
  if (isLoading) return <p className="mt-5 text-sm text-muted-foreground">Loading course…</p>;
  if (error || !course) return <div><Link to="/admin/courses">← Courses</Link><p className="mt-5 text-sm text-destructive">{error ? "Could not load this course. Check your admin access and API connection." : "Course not found."}</p></div>;
  return <CourseForm key={course.id} course={course} />;
}
