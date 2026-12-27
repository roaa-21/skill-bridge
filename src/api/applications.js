import api from "./axios.js";

export const applyToOpportunity = (opportunityId) =>
  api.post("/applications/", { opportunityId }).then((r) => r.data);
export const getMyApplications = () =>
  api.get("/applications/my/").then((r) => r.data);
export const getApplicants = (opportunityId) =>
  api.get("/applications/", { params: { opportunityId } }).then((r) => r.data);
export const updateApplicationStatus = (id, status) =>
  api.patch(`/applications/${id}/status/`, { status }).then((r) => r.data);