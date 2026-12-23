import { useQuery, useMutation, useQueryClient, keepPreviousData } from "@tanstack/react-query";
import {
  getAllDosen,
  getDosenById,
  createDosen,
  updateDosen,
  deleteDosen,
} from "@/api/dosenService";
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

export const useDosen = (query = {}) => {
  return useQuery({
    queryKey: ["dosen", query],
    queryFn: () => getAllDosen(query),
    select: parsePagedResponse,
    placeholderData: keepPreviousData,
  });
};

export const useDosenDetail = (id) => {
  return useQuery({
    queryKey: ["dosen", id],
    queryFn: () => getDosenById(id),
    select: (res) => res?.data || null,
    enabled: !!id,
  });
};

export const useCreateDosen = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createDosen,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["dosen"] });
      toastSuccess("Data berhasil ditambahkan");
    },
    onError: (err) => toastError(err.message),
  });
};

export const useUpdateDosen = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }) => updateDosen(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["dosen"] });
      toastSuccess("Data berhasil diperbarui");
    },
    onError: (err) => toastError(err.message),
  });
};

export const useDeleteDosen = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteDosen,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["dosen"] });
      toastSuccess("Data berhasil dihapus");
    },
    onError: (err) => toastError(err.message),
  });
};