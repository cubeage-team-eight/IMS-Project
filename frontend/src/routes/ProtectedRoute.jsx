import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { getProtectedRouteAccess } from "../utils/protectedRouteAccess";

const ProtectedRoute = ({ allowedRole, loginPath, fallbackPath }) => {
  const { user, loading } = useAuth();
  const location = useLocation();

  // Wait until authentication check completes
  if (loading) {
    return <div>Loading...</div>;
  }

  const access = getProtectedRouteAccess({
    user,
    allowedRole,
    loginPath,
    fallbackPath,
  });

  // Preserve the original URL, including QR session query
  if (access.status === "unauthenticated") {
    return (
      <Navigate
        to={access.redirectTo}
        state={{ from: location }}
        replace
      />
    );
  }

  // Prevent users from accessing another role's routes
  if (access.status === "forbidden") {
    return <Navigate to={access.redirectTo} replace />;
  }

  return <Outlet />;
};

export default ProtectedRoute;
