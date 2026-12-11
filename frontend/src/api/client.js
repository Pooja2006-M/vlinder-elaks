import axios from "axios";

const api = axios.create({ baseURL: import.meta.env.VITE_API_URL || "http://localhost:8000/api" });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (r) => r,
  (err) => {
    const url = err.config?.url || "";
    if (err.response?.status === 401 && !url.startsWith("/auth/login")) {
      localStorage.removeItem("token");
      if (!["/login", "/register"].includes(window.location.pathname)) window.location.assign("/login");
    }
    return Promise.reject(err);
  }
);

// Turns FastAPI errors (string or validation list) into one readable message.
export function errorMessage(err) {
  const d = err.response?.data?.detail;
  if (!err.response) return "Can't reach the server. Check that the backend is running.";
  if (typeof d === "string") return d;
  if (Array.isArray(d)) return d.map((x) => `${x.loc?.slice(-1)[0]}: ${x.msg}`).join(". ");
  return "Something went wrong. Try again.";
}

export default api;
