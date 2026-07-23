import { useState, useEffect } from "react";
import { getAllPosts, getDashboard } from "../services/api";
import { useNavigate } from "react-router-dom";

export default function Dashboard() {
  const [open, setOpen] = useState(false);
  const [user, setUser] = useState({});
  const [posts, setPosts] = useState([]);

  const navigate = useNavigate();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const userRes = await getDashboard();
        setUser(userRes); // 🔥 fix: was userRes.data

        const postsRes = await getAllPosts();
        setPosts(postsRes); // 🔥 fix: was postsRes.data
      } catch (err) {
        console.log(err);
      }
    };

    fetchData();
  }, []);

  return (
    <div className="min-h-screen flex bg-gray-100 dark:bg-gray-900">

      {/* Sidebar toggle */}
      <div>
        {!open && (
          <button
            onClick={() => setOpen(true)}
            className="absolute top-5 left-5 z-20 bg-blue-500 text-white p-2 rounded-lg"
          >
            ☰
          </button>
        )}

        <div className={`fixed top-0 left-0 w-64 h-full bg-white dark:bg-gray-800 shadow-lg transform transition ${open ? "translate-x-0" : "-translate-x-full"}`}>
          <div className="p-6 flex flex-col h-full">
            <div className="flex justify-between mb-6">
              <h2 className="text-xl font-bold text-blue-600">Settings</h2>
              <button onClick={() => setOpen(false)}>✕</button>
            </div>

            <div className="space-y-4 flex-grow">
              <button onClick={() => navigate("/edit-profile")}>Edit Profile</button>
              <button onClick={() => navigate("/create-post")}>Create Post</button>
              <button onClick={() => navigate("/my-posts")}>My Posts</button>
              <button onClick={() => navigate("/delete-account")} className="text-red-500">
                Delete Account
              </button>
            </div>

            <div className="space-y-4 mt-auto">
              <button onClick={() => navigate("/contact")}>Contact Us</button>
              <button onClick={() => navigate("/about")}>About Us</button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className={`flex-1 p-6 transition ${open ? "ml-64" : ""}`}>
        <div className="max-w-6xl mx-auto bg-white dark:bg-gray-800 p-6 rounded-lg shadow">

          <h2 className="text-2xl font-bold mb-4">
            Welcome, {user.first_name} 👋
          </h2>
          <p className="mb-6 text-gray-600 dark:text-gray-300">Let's make today count 🚀</p>

          <h3 className="text-xl font-semibold mb-4">Other Users' Posts</h3>

          {posts.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {posts.map((post) => (
                <div key={post.id} className="border p-4 rounded-lg shadow hover:shadow-lg transition">
                  <h4 className="font-semibold">{post.user}</h4>
                  <p className="text-sm text-gray-500">{post.created_at}</p>

                  <div className="mt-3">
                    {post.media_type === "image" ? (
                      <img src={`/api${post.media_file}`} className="rounded" />
                    ) : (
                      <video controls className="rounded">
                        <source src={`/api${post.media_file}`} />
                      </video>
                    )}
                  </div>

                  <p className="mt-2">{post.caption}</p>

                  <div className="mt-4 flex gap-4 text-sm">
                    <button className="text-blue-500">Like</button>
                    <button>Comment</button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p>No posts found</p>
          )}
        </div>
      </div>
    </div>
  );
}