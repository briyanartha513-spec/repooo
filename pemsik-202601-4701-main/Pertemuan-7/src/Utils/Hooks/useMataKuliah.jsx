import { useQuery, useMutation, useQueryClient, keepPreviousData } from "@tanstack/react-query";
import {
  getAllMataKuliah,
  getMataKuliahById,
  createMataKuliah,
  updateMataKuliah,
  deleteMataKuliah,
} from "@/api/mataKuliahService";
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

export const useMataKuliah = (query = {}) => {
  return useQuery({
    queryKey: ["mata-kuliah", query],
    queryFn: () => getAllMataKuliah(query),
    select: parsePagedResponse,
    placeholderData: keepPreviousData,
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