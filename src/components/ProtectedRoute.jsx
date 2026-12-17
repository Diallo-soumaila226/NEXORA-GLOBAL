import { useEffect, useState } from "react";
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { getCurrentRole, getCurrentSession } from "../services/auth";
import AccessDenied from "../pages/AccessDenied";

export default function ProtectedRoute({ allowedRoles = [], children }) {
  const location = useLocation();
  const [status, setStatus] = useState("loading");
  const [role, setRole] = useState(null);

  useEffect(() => {
    let active = true;

    async function verifyAccess() {
      try {
        const session = await getCurrentSession();
        if (!session?.user) {
          if (active) setStatus("signed-out");
          return;
        }

        const currentRole = await getCurrentRole(session.user.id);
        if (!active) return;

        setRole(currentRole);
        setStatus("ready");
      } catch (error) {
        console.error("Access verification failed:", error);
        if (active) setStatus("error");
      }
    }

    verifyAccess();
    return () => { active = false; };
  }, []);

  if (status === "loading") {
    return <div className="security-loading" role="status">Vérification des accès…</div>;
  }

  if (status === "signed-out") {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  if (status === "error") {
    return <AccessDenied message="Impossible de vérifier vos autorisations." />;
  }

  if (allowedRoles.length > 0 && !allowedRoles.includes(role)) {
    return <AccessDenied />;
  }

  return children ?? <Outlet />;
}
