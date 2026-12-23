import axios from "./axiosInstance";

const cleanParams = (params = {}) =>
  Object.fromEntries(
    Object.entries(params).filter(([, v]) => v !== "" && v !== undefined && v !== null)
  );

export const getAllKelas = (params = {}) =>
  axios.get("/kelas", { params: cleanParams(params) });
export const getKelas = (id) => axios.get(`/kelas/${id}`);
export const storeKelas = (data) => axios.post("/kelas", data);
export const updateKelas = (id, data) => axios.put(`/kelas/${id}`, data);
export const deleteKelas = (id) => axios.delete(`/kelas/${id}`);