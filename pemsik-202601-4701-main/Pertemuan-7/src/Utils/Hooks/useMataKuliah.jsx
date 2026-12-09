import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getAllMataKuliah,
  getMataKuliahById,
  createMataKuliah,
  updateMataKuliah,
  deleteMataKuliah,
} from "@/Api/mataKuliahService";
import { toastSuccess, toastError } from "@/Utils/Helpers/ToastHelpers";

export const useMataKuliah = () => {
  return useQuery({
    queryKey: ["mata-kuliah"],
    queryFn: getAllMataKuliah,
    select: (res) => res?.data ?? [],
  });
};

export const useMataKuliahDetail = (id) => {
  return useQuery({
    queryKey: ["mata-kuliah", id],
    queryFn: () => getMataKuliahById(id),
    select: (res) => res?.data || null,
    enabled: !!id,
  });
};

export const useCreateMataKuliah = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createMataKuliah,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["mata-kuliah"] });
      toastSuccess("Data berhasil ditambahkan");
    },
    onError: (err) => toastError(err.message),
  });
};

export const useUpdateMataKuliah = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }) => updateMataKuliah(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["mata-kuliah"] });
      toastSuccess("Data berhasil diperbarui");
    },
    onError: (err) => toastError(err.message),
  });
};

export const useDeleteMataKuliah = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteMataKuliah,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["mata-kuliah"] });
      toastSuccess("Data berhasil dihapus");
    },
    onError: (err) => toastError(err.message),
  });
};