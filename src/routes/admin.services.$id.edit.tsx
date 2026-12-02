import { createFileRoute, Link } from "@tanstack/react-router";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { ServiceForm } from "@/features/admin/components/ServiceForm";
import { useServices } from "@/features/public/services";

export const Route = createFileRoute("/admin/services/$id/edit")({
  component: () => (
    <ProtectedRoute requiredPermission="canManageServices">
      <ServiceEditor />
    </ProtectedRoute>
  ),
});

function ServiceEditor() {
  const { id } = Route.useParams();
  const { data = [], isLoading, error } = useServices(true);
  const service = data.find((item) => String(item.id) === id);

  if (isLoading) {
    return <p className="mt-5 text-sm text-muted-foreground">Loading service…</p>;
  }

  if (error || !service) {
    return (
      <div>
        <Link to="/admin/services">← Services</Link>
        <p className="mt-5 text-sm text-destructive">
          {error
            ? "Could not load this service. Check your admin access and API connection."
            : "Service not found."}
        </p>
      </div>
    );
  }

  return <ServiceForm key={service.id} service={service} />;
}
