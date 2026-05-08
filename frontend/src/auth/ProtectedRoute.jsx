import { Navigate } from "react-router-dom";
import { useAuth } from "./AuthContext";

const ProtectedRoute = ({ children }) => {
  const { token, isExpired } = useAuth();

  if (!token || isExpired()) {
    return <Navigate to="/login" replace />;
  }

  return children;
};

export default ProtectedRoute;
