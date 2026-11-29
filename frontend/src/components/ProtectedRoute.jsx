import { Navigate } from "react-router-dom";
import { getStoredUser } from "../lib/session";

/*
  Use <ProtectedRoute requiredRole="farmer"> or requiredRole="trader".
  - not logged in            -> that role's login page
  - logged in as other role  -> their own dashboard (not the wrong pages)
  The backend still checks roles too; this only keeps the screens correct.
*/
function ProtectedRoute({ children, requiredRole }) {
  const token = localStorage.getItem("token");
  const user = getStoredUser();

  if (!token || !user) {
    const loginPath = requiredRole === "trader" ? "/Trader/TraderLogin" : "/login";
    return <Navigate to={loginPath} replace />;
  }

  if (requiredRole && user.role !== requiredRole) {
    const home = user.role === "trader" ? "/Trader/TraderDashboard" : "/farmerdashboard";
    return <Navigate to={home} replace />;
  }

  return children;
}

export default ProtectedRoute;
