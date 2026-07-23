import { useNavigate } from "react-router-dom";
import { logoutUser } from "../services/api";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const navigate = useNavigate();
  const { isAuth, logout } = useAuth();

  const handleLogout = async () => {
    try {
      await logoutUser();
      logout();
      navigate("/login");
    } catch (err) {
      console.log(err);
    }
  };

  return (
    <nav className="fixed top-0 left-0 w-full bg-white dark:bg-gray-900 shadow z-50">
      <div className="max-w-7xl mx-auto px-6 py-3 flex justify-between items-center">

        <h1
          onClick={() => navigate("/dashboard")}
          className="text-xl font-bold text-indigo-600 cursor-pointer"
        >
          MyApp
        </h1>

        <div className="flex items-center gap-4">
          {isAuth ? (
            <>
              <button onClick={() => navigate("/dashboard")} className="text-sm hover:text-indigo-600">
                Dashboard
              </button>
              <button onClick={() => navigate("/create-post")} className="text-sm hover:text-indigo-600">
                Create Post
              </button>
              <button onClick={() => navigate("/my-posts")} className="text-sm hover:text-indigo-600">
                My Posts
              </button>
              <button onClick={handleLogout} className="bg-red-500 text-white px-3 py-1 rounded-md hover:bg-red-600">
                Logout
              </button>
            </>
          ) : (
            <>
              <button onClick={() => navigate("/login")} className="text-sm hover:text-indigo-600">
                Login
              </button>
              <button onClick={() => navigate("/")} className="bg-indigo-600 text-white px-3 py-1 rounded-md hover:bg-indigo-500">
                Register
              </button>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}