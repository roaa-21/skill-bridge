import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api",
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// AuthContext registers what to do when the server rejects the saved session.
let onSessionExpired = () => {};
export const setSessionExpiredHandler = (handler) => {
  onSessionExpired = handler;
};

api.interceptors.response.use(undefined, (error) => {
  const token = localStorage.getItem("token");
  // Ignore wrong login details, and late replies to a session that already ended.
  const isCurrentSession = token && error.config?.headers?.Authorization === `Bearer ${token}`;
  const isLogin = error.config?.url === "/auth/login/";
  if (error.response?.status === 401 && isCurrentSession && !isLogin) onSessionExpired();
  return Promise.reject(error);
});

export default api;
