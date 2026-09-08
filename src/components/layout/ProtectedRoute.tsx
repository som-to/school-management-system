import type { ReactNode } from "react";
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { Spinner } from "@/components/ui";
import { useAuth } from "@/context/AuthContext";
import { Forbidden403 } from "@/pages/error/Forbidden403";
import type { Role } from "@/types";

function FullPageLoader() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-canvas text-primary">
      <Spinner size={36} />
    </div>
  );
}

export function ProtectedRoute() {
  const { isAuthenticated, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) return <FullPageLoader />;
  if (!isAuthenticated) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  return <Outlet />;
}

/** Wrap a route element to restrict it to specific roles. */
export function RoleGate({ allow, children }: { allow: Role[]; children: ReactNode }) {
  const { user } = useAuth();
  if (user && !allow.includes(user.role)) return <Forbidden403 />;
  return <>{children}</>;
}
