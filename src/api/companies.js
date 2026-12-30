import api from "./axios.js";

export const getCompanyProfile = () => api.get("/companies/me/").then((r) => r.data);
