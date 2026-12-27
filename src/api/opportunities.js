import api from "./axios.js";

export const getOpportunities = (params) =>
  api.get("/opportunities/", { params }).then((r) => r.data);
export const getOpportunity = (id) =>
  api.get(`/opportunities/${id}/`).then((r) => r.data);
export const createOpportunity = (data) =>
  api.post("/opportunities/", data).then((r) => r.data);
export const updateOpportunity = (id, data) =>
  api.put(`/opportunities/${id}/`, data).then((r) => r.data);
export const getMyOpportunities = () =>
  api.get("/opportunities/mine/").then((r) => r.data);