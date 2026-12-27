import api from "./axios.js";

export const getProfile = () => api.get("/students/me/").then((r) => r.data);
export const updateProfile = (data) => api.put("/students/me/", data).then((r) => r.data);
export const getSkills = () => api.get("/students/me/skills/").then((r) => r.data);
export const addSkill = (name) => api.post("/students/me/skills/", { name }).then((r) => r.data);
export const removeSkill = (skillId) => api.delete(`/students/me/skills/${skillId}/`);