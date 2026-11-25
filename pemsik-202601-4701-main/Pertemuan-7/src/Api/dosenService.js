import axiosInstance from "./axiosInstance";

export const getAllDosen = () => axiosInstance.get("/dosen");
export const getDosenById = (id) => axiosInstance.get(`/dosen/${id}`);
export const createDosen = (data) => axiosInstance.post("/dosen", data);
export const updateDosen = (id, data) => axiosInstance.put(`/dosen/${id}`, data);
export const deleteDosen = (id) => axiosInstance.delete(`/dosen/${id}`);