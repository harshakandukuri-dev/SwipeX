import { Navigate } from "react-router-dom";
import { useSelector } from "react-redux";
import type { RootState } from "../store/store";
import type { Role } from "../types";

export default function ProtectedRoute({
  children,
  allow,
}: {
  children: React.ReactNode;
  allow: Role[];
}) {
  const { token, role } = useSelector((s: RootState) => s.auth);

  if (!token || !role) return <Navigate to="/login" replace />;
  if (!allow.includes(role)) return <Navigate to={`/${role.replace("_", "-")}/dashboard`} replace />;

  return <>{children}</>;
}
