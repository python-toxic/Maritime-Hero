import { createFileRoute } from "@tanstack/react-router";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { CourseForm } from "@/features/admin/components/CourseForm";
export const Route = createFileRoute("/admin/courses/new")({ component: () => <ProtectedRoute requiredPermission="canManageCourses"><CourseForm /></ProtectedRoute> });
