import axiosInstance from "./axiosInstance";

export const getAllMataKuliah = () => axiosInstance.get("/mataKuliah");
export const getMataKuliahById = (id) => axiosInstance.get(`/mataKuliah/${id}`);
export const createMataKuliah = (data) => axiosInstance.post("/mataKuliah", data);
export const updateMataKuliah = (id, data) => axiosInstance.put(`/mataKuliah/${id}`, data);
export const deleteMataKuliah = (id) => axiosInstance.delete(`/mataKuliah/${id}`);