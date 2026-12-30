import api from "./axios.js";

export const getCompanyProfile = () => api.get("/companies/me/").then((r) => r.data);
export const updateCompanyProfile = (data) => api.put("/companies/me/", data).then((r) => r.data);
