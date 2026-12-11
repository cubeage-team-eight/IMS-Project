export const getProtectedRouteAccess = ({
  user,
  allowedRole,
  loginPath,
  fallbackPath,
}) => {
  if (!user) {
    return {
      status: "unauthenticated",
      redirectTo: loginPath,
    };
  }

  const userRole =
    typeof user.role === "object" ? user.role?.name : user.role;

  if (userRole !== allowedRole) {
    return {
      status: "forbidden",
      redirectTo: fallbackPath,
    };
  }

  return { status: "allowed" };
};
