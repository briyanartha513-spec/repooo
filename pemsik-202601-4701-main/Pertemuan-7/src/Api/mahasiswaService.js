import axiosInstance from "./axiosInstance";

const cleanParams = (params = {}) =>
  Object.fromEntries(
    Object.entries(params).filter(([, v]) => v !== "" && v !== undefined && v !== null)
  );

export const getAllMahasiswa = (params = {}) =>
  axiosInstance.get("/mahasiswa", { params: cleanParams(params) });

export const getMahasiswaByNim = (nim) =>
  axiosInstance.get("/mahasiswa", { params: { nim } });

export const createMahasiswa = (data) =>
  axiosInstance.post("/mahasiswa", data);

export const updateMahasiswa = (id, data) =>
  axiosInstance.put(`/mahasiswa/${id}`, data);

export const deleteMahasiswa = (id) =>
  axiosInstance.delete(`/mahasiswa/${id}`);