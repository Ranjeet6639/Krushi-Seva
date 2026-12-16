import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api"
});

// Automatically attach the JWT token to every request
// This is why you don't need to manually write Authorization headers in any component
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Automatically handle expired/invalid token globally
// If backend returns 401, clear storage and redirect to login
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // a failed login/OTP call also returns 401 - that should show its message,
    // not log the user out and reload the page.
    const isAuthCall = error.config?.url?.startsWith("/auth/");
    if (error.response?.status === 401 && !isAuthCall) {
      let wasAdmin = false;
      try {
        wasAdmin = JSON.parse(localStorage.getItem("currentUser") || "null")?.role === "admin";
      } catch {
        wasAdmin = false;
      }
      localStorage.removeItem("token");
      localStorage.removeItem("currentUser");
      window.location.href = wasAdmin ? "/admin/login" : "/login";
    }
    return Promise.reject(error);
  }
);

export default api;