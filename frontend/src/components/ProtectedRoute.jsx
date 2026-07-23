import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function ProtectedRoute({ children }) {
  const { isAuth } = useAuth();

  if (isAuth === null) return <p className="text-center mt-20">Loading...</p>;
  if (!isAuth) return <Navigate to="/login" replace />;

  return children;
}