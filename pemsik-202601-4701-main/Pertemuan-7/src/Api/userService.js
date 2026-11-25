import axiosInstance from "./axiosInstance";

export const getAllUsers = () => axiosInstance.get("/users");
export const updateUser = (id, data) => axiosInstance.patch(`/users/${id}`, data);