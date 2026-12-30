import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import PageState from "../components/PageState.jsx";

// Hides pages in the UI only. The Backend enforces permissions too.
export default function ProtectedRoute({ roles }) {
  const { user, checking } = useAuth();
  if (checking) return <main className="in page"><PageState loading /></main>;
  if (!user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/" replace />;
  return <Outlet />;
}
