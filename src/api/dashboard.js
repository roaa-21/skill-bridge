import api from "./axios.js";

export const getStats = () => api.get("/dashboard/stats/").then((r) => r.data);
export const getNotifications = () => api.get("/notifications/").then((r) => r.data);
export const markNotificationRead = (id) =>
  api.patch(`/notifications/${id}/read/`).then((r) => r.data);
export const getPendingCompanies = () =>
  api.get("/admin/companies/", { params: { status: "pending" } }).then((r) => r.data);
export const updateCompanyStatus = (id, status) =>
  api.patch(`/admin/companies/${id}/status/`, { status }).then((r) => r.data);