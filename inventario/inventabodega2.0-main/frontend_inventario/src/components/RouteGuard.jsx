// src/components/RouteGuard.jsx
import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function RouteGuard({ children, roles = [] }) {
  const { user } = useAuth();

  // 1) No logeado → Login
  if (!user) {
    return <Navigate to="/" replace />;
  }

  // 2) Contraseña temporal → obligado a cambiar
  if (user.password_temporal === true || user.password_temporal === "true") {
    return <Navigate to="/cambiar-password" replace />;
  }

  // 3) Validación de roles
  if (roles.length > 0 && !roles.includes(user.rol)) {
    switch (user.rol) {
      case "ADMIN":
        return <Navigate to="/dashboard-admin" replace />;
      case "JEFE":
        return <Navigate to="/dashboard-jefe" replace />;
      case "BODEGUERO":
        return <Navigate to="/dashboard-bodeguero" replace />;
      default:
        return <Navigate to="/" replace />;
    }
  }

  // 4) Acceso permitido
  return children;
}
