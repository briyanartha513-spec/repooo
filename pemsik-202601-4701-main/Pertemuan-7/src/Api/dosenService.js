import axiosInstance from "./axiosInstance";

const cleanParams = (params = {}) =>
  Object.fromEntries(
    Object.entries(params).filter(([, v]) => v !== "" && v !== undefined && v !== null)
  );

export const getAllDosen = (params = {}) =>
  axiosInstance.get("/dosen", { params: cleanParams(params) });
export const getDosenById = (id) => axiosInstance.get(`/dosen/${id}`);
export const createDosen = (data) => axiosInstance.post("/dosen", data);
export const updateDosen = (id, data) => axiosInstance.put(`/dosen/${id}`, data);
export const deleteDosen = (id) => axiosInstance.delete(`/dosen/${id}`);