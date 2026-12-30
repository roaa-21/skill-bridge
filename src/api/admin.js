import api from "./axios.js";

export const getUsers = (params) => api.get("/admin/users/", { params }).then((r) => r.data);
export const setUserActive = (id, active) =>
  api.patch(`/admin/users/${id}/active/`, { active }).then((r) => r.data);
export const getAllOpportunities = () => api.get("/admin/opportunities/").then((r) => r.data);
export const deleteAnyOpportunity = (id) => api.delete(`/admin/opportunities/${id}/`);
