import axiosInstance from "./axiosInstance";
import { ROLE_PERMISSIONS } from "@/Utils/Helpers/PermissionHelpers";

export const registerUser = async ({ nama, email, password }) => {
  const { data: existing } = await axiosInstance.get("/users", { params: { email } });
  if (existing.length > 0) throw new Error("Email sudah terdaftar");
  return axiosInstance.post("/users", {
    nama,
    email,
    password,
    role: "mahasiswa",
    permissions: ROLE_PERMISSIONS.mahasiswa,
  });
};

export const loginUser = async ({ email, password }) => {
  const { data } = await axiosInstance.get("/users", { params: { email, password } });
  return data[0] || null;
};