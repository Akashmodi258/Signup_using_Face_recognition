import { useState } from "react";
import { loginUser } from "../services/api";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Login() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [formData, setFormData] = useState({ username: "", password: "" });
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    try {
      const res = await loginUser(formData);
      login(res.token); // 🔥 store token
      navigate("/dashboard");
    } catch (err) {
      setMessage(err?.error || JSON.stringify(err?.details) || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-6 py-12 bg-white dark:bg-gray-900 text-gray-800 dark:text-white">
      <div className="w-full max-w-sm">
        <h2 className="text-2xl font-bold text-center mb-6">Sign in to your account</h2>

        {message && <p className="text-center mb-4 text-red-500">{message}</p>}

        <form className="space-y-4" onSubmit={handleSubmit}>
          <input name="username" type="email" placeholder="Email" onChange={handleChange}
            className="w-full p-2 rounded-md border bg-transparent" required />
          <input name="password" type="password" placeholder="Password" onChange={handleChange}
            className="w-full p-2 rounded-md border bg-transparent" required />
          <button type="submit" disabled={loading}
            className="w-full bg-indigo-600 py-2 rounded-md text-white hover:bg-indigo-500 disabled:opacity-50">
            {loading ? "Signing in..." : "Sign in"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-gray-500">
          Not a member?
          <span onClick={() => navigate("/")} className="text-indigo-600 cursor-pointer ml-1">
            Register here
          </span>
        </p>
      </div>
    </div>
  );
}