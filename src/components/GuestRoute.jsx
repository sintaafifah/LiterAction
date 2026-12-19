import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function GuestRoute({ children }) {
  const { isAuthenticated, loading } = useAuth();
  const location = useLocation();

  const from = location.state?.from;
  const pathname = from?.pathname;

  const isAllowed =
    typeof pathname === "string" &&
    (pathname === "/progress" || pathname === "/assessment/pre" || pathname === "/assessment/post" || pathname.startsWith("/modul/"));

  const destination = isAllowed
    ? {
        pathname,
        search: from.search || "",
        hash: from.hash || "",
      }
    : "/modul";

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-white">
        <p className="font-ui text-sm text-slate-500">
          Memuat...
        </p>
      </div>
    );
  }

  if (isAuthenticated) {
    return <Navigate to={destination} replace />;
  }

  return children;
}
