import axiosInstance from "./axiosInstance";

const cleanParams = (params = {}) =>
  Object.fromEntries(
    Object.entries(params).filter(([, v]) => v !== "" && v !== undefined && v !== null)
  );

export const getAllMataKuliah = (params = {}) =>
  axiosInstance.get("/mataKuliah", { params: cleanParams(params) });
export const getMataKuliahById = (id) => axiosInstance.get(`/mataKuliah/${id}`);
export const createMataKuliah = (data) => axiosInstance.post("/mataKuliah", data);
export const updateMataKuliah = (id, data) => axiosInstance.put(`/mataKuliah/${id}`, data);
export const deleteMataKuliah = (id) => axiosInstance.delete(`/mataKuliah/${id}`);