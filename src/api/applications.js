import api from "./axios.js";

const BULK_LIMIT = 50; // the Backend accepts at most 50 applications per request

export const applyToOpportunity = (opportunityId) =>
  api.post("/applications/", { opportunityId }).then((r) => r.data);
export const getMyApplications = () =>
  api.get("/applications/my/").then((r) => r.data);
export const getApplicants = (opportunityId) =>
  api.get("/applications/", { params: { opportunityId } }).then((r) => r.data);
export const updateApplicationStatus = (id, status) =>
  api.patch(`/applications/${id}/status/`, { status }).then((r) => r.data);
export async function updateApplicationStatuses(ids, status) {
  for (let i = 0; i < ids.length; i += BULK_LIMIT) {
    await api.patch("/applications/bulk/status/", { ids: ids.slice(i, i + BULK_LIMIT), status });
  }
}
