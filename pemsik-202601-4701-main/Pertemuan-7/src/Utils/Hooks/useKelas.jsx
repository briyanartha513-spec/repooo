import { useQuery, useMutation, useQueryClient, keepPreviousData } from "@tanstack/react-query";
import {
  getAllKelas,
  getKelas,
  storeKelas,
  updateKelas,
  deleteKelas,
} from "@/api/kelasService";
import { toastSuccess, toastError } from "@/Utils/Helpers/ToastHelpers";

const parsePagedResponse = (res) => {
  const rows = Array.isArray(res?.data) ? res.data : [];
  const totalHeader = res?.headers?.["x-total-count"];
  const parsedTotal = Number.parseInt(totalHeader ?? "", 10);
  return {
    data: rows,
    total: Number.isNaN(parsedTotal) ? rows.length : parsedTotal,
  };
};

export const useKelas = (query = {}) => {
  return useQuery({
    queryKey: ["kelas", query],
    queryFn: () => getAllKelas(query),
    select: parsePagedResponse,
    placeholderData: keepPreviousData,
  });
};

export const useKelasDetail = (id) => {
  return useQuery({
    queryKey: ["kelas", id],
    queryFn: () => getKelas(id),
    select: (res) => res?.data,
    enabled: !!id,
  });
};

export const useStoreKelas = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: storeKelas,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["kelas"] });
      toastSuccess("Data kelas berhasil ditambahkan");
    },
    onError: () => toastError("Gagal menambahkan data kelas"),
  });
};

export const useUpdateKelas = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }) => updateKelas(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["kelas"] });
      toastSuccess("Data kelas berhasil diperbarui");
    },
    onError: () => toastError("Gagal memperbarui data kelas"),
  });
};

export const useDeleteKelas = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteKelas,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["kelas"] });
      toastSuccess("Data kelas berhasil dihapus");
    },
    onError: () => toastError("Gagal menghapus data kelas"),
  });
};