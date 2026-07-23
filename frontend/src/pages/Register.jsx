import { useState, useRef, useEffect } from "react";
import { registerUser } from "../services/api";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Register() {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const navigate = useNavigate();
  const { login } = useAuth();

  const [formData, setFormData] = useState({
    first_name: "",
    last_name: "",
    email: "",
    password1: "",
    password2: "",
  });

  const [imageFile, setImageFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    navigator.mediaDevices
      .getUserMedia({ video: true })
      .then((stream) => {
        videoRef.current.srcObject = stream;
      })
      .catch(() => setMessage("Camera access denied"));
  }, []);

  const handleCapture = (e) => {
    e.preventDefault();
    const canvas = canvasRef.current;
    const video = videoRef.current;
    canvas.getContext("2d").drawImage(video, 0, 0, 640, 480);
    const dataURL = canvas.toDataURL("image/png");
    setPreview(dataURL);
    fetch(dataURL)
      .then((res) => res.blob())
      .then((blob) => {
        setImageFile(new File([blob], "profile.png", { type: "image/png" }));
      });
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!imageFile) {
      setMessage("Please capture a profile photo first");
      return;
    }

    setLoading(true);
    setMessage("");

    const data = new FormData();
    Object.keys(formData).forEach((key) => data.append(key, formData[key]));
    data.append("profile_photo", imageFile);

    try {
      const res = await registerUser(data);
      setMessage(res.message || "Registration successful!");
      login(res.token);
      setTimeout(() => navigate("/dashboard"), 1500);
    } catch (err) {
      console.log("Register error:", err);
      setMessage(
        err?.error ||
        JSON.stringify(err?.details) ||
        "Registration failed"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-6 py-12 bg-white dark:bg-gray-900 text-gray-800 dark:text-white transition">
      <div className="w-full max-w-sm">

        <h2 className="text-2xl font-bold text-center mb-6">
          Register for an Account
        </h2>

        {message && (
          <p className={`text-center mb-4 ${message.includes("success") ? "text-green-500" : "text-red-500"}`}>
            {message}
          </p>
        )}

        <form className="space-y-4" onSubmit={handleSubmit}>

          <div>
            <label className="text-sm font-medium">Profile Photo</label>
            <video ref={videoRef} autoPlay className="w-full rounded-md border mt-2" />
            <button
              onClick={handleCapture}
              className="w-full mt-2 bg-indigo-600 text-white py-2 rounded-md hover:bg-indigo-500"
            >
              Capture Photo
            </button>
            <canvas ref={canvasRef} width="640" height="480" className="hidden" />
            {preview && (
              <img src={preview} alt="preview" className="mt-2 rounded-md w-full" />
            )}
          </div>

          <input name="first_name" placeholder="First Name" onChange={handleChange}
            className="w-full p-2 rounded-md border bg-transparent" required />

          <input name="last_name" placeholder="Last Name" onChange={handleChange}
            className="w-full p-2 rounded-md border bg-transparent" required />

          <input name="email" type="email" placeholder="Email" onChange={handleChange}
            className="w-full p-2 rounded-md border bg-transparent" required />

          <input name="password1" type="password" placeholder="Password" onChange={handleChange}
            className="w-full p-2 rounded-md border bg-transparent" required />

          <input name="password2" type="password" placeholder="Confirm Password" onChange={handleChange}
            className="w-full p-2 rounded-md border bg-transparent" required />

          <button type="submit" disabled={loading}
            className="w-full bg-indigo-600 py-2 rounded-md text-white hover:bg-indigo-500 disabled:opacity-50">
            {loading ? "Registering..." : "Register"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-gray-500">
          Already have an account?
          <span onClick={() => navigate("/login")} className="text-indigo-600 cursor-pointer ml-1">
            Sign in
          </span>
        </p>
      </div>
    </div>
  );
}