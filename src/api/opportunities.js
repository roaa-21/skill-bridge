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
export const closeOpportunity = (id) =>
  api.patch(`/opportunities/${id}/close/`).then((r) => r.data);
export const deleteOpportunity = (id) => api.delete(`/opportunities/${id}/`);
export const getOpportunityMap = (id) =>
  api.get(`/opportunities/${id}/map/`).then((r) => r.data);

// The API has no list of majors, so collect them from the open opportunities.
export async function getMajors() {
  const majors = new Map();
  let page = 1;
  let totalPages = 1;
  while (page <= totalPages) {
    const result = await getOpportunities({ page, limit: 100, sort: "latest" });
    // The filter ignores upper and lower case, so show each major once.
    for (const { major } of result.items) {
      if (!majors.has(major.toLowerCase())) majors.set(major.toLowerCase(), major);
    }
    totalPages = result.totalPages;
    page += 1;
  }
  return [...majors.values()].sort((a, b) => a.localeCompare(b));
}
