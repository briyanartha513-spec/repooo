import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getAllKelas,
  getKelas,
  storeKelas,
  updateKelas,
  deleteKelas,
} from "@/Api/kelasService";
import { toastSuccess, toastError } from "@/Utils/Helpers/ToastHelpers";

export const useKelas = () => {
  return useQuery({
    queryKey: ["kelas"],
    queryFn: getAllKelas,
    select: (res) => res?.data ?? [],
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