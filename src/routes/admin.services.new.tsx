import { createFileRoute } from "@tanstack/react-router";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { ServiceForm } from "@/features/admin/components/ServiceForm";

export const Route = createFileRoute("/admin/services/new")({
  component: () => (
    <ProtectedRoute requiredPermission="canManageServices">
      <ServiceForm />
    </ProtectedRoute>
  ),
});
