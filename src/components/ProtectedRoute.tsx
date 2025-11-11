import { Navigate } from "react-router-dom";

interface ProtectedRouteProps {
  children: JSX.Element;
  role?: string; // "admin" o "user"
}

export default function ProtectedRoute({
  children,
  role,
}: ProtectedRouteProps) {
  const storedUser = localStorage.getItem("user");

  let user = null;
  try {
    user = storedUser ? JSON.parse(storedUser) : null;
  } catch (error) {
    // Si el JSON está corrupto, limpiar localStorage y redirigir
    console.error("Error parsing user data:", error);
    localStorage.removeItem("user");
    return <Navigate to="/login" replace />;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (role && user.role !== role) {
    return <Navigate to="/" replace />; // si no tiene permisos, vuelve a Home
  }

  return children;
}
