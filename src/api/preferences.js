import api from "./axios.js";

export const getPreferences = () => api.get("/preferences/me/").then((r) => r.data);
export const updatePreferences = (data) => api.put("/preferences/me/", data).then((r) => r.data);
