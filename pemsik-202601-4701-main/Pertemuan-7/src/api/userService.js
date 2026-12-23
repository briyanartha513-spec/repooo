import axiosInstance from "./axiosInstance";

const cleanParams = (params = {}) =>
  Object.fromEntries(
    Object.entries(params).filter(([, v]) => v !== "" && v !== undefined && v !== null)
  );

export const getAllUsers = (params = {}) =>
  axiosInstance.get("/users", { params: cleanParams(params) });
export const updateUser = (id, data) => axiosInstance.patch(`/users/${id}`, data);