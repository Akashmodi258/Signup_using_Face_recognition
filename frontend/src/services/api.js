const BASE_URL = "/api/";

// 🔥 Store token in memory
let authToken = null;

export const setToken = (token) => { authToken = token; };
export const clearToken = () => { authToken = null; };
export const getToken = () => authToken;

const request = async (url, options = {}) => {
  try {
    const headers = { ...options.headers };
    if (authToken) {
      headers['X-Auth-Token'] = authToken;
    }

    const res = await fetch(BASE_URL + url, {
      ...options,
      headers,
    });

    const data = await res.json();

    if (!res.ok) throw data;

    return data;
  } catch (err) {
    throw err;
  }
};

export const registerUser = (data) =>
  request("register_api/", { method: "POST", body: data });

export const loginUser = (data) =>
  request("login_api/", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });

export const logoutUser = () =>
  request("logout_api/", { method: "POST" });

export const getDashboard = () => request("dashboard_api/");
export const updateProfile = (data) =>
  request("dashboard_api/", { method: "POST", body: data });
export const editProfile = (data) =>
  request("edit_profile_api/", { method: "POST", body: data });
export const getProfile = () => request("edit_profile_api/");
export const deleteAccount = () =>
  request("delete_account_api/", { method: "DELETE" });
export const getAllPosts = () => request("home_api/");
export const createPost = (data) =>
  request("create_post_api/", { method: "POST", body: data });
export const getMyPosts = () => request("my_posts_api/");
export const getContact = () => request("contact_api/");
export const getAbout = () => request("about_api/");