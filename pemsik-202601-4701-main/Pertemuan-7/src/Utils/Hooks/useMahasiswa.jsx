import { useQuery, useMutation, useQueryClient, keepPreviousData } from "@tanstack/react-query";
import {
  getAllMahasiswa,
  getMahasiswaByNim,
  createMahasiswa,
  updateMahasiswa,
  deleteMahasiswa,
} from "@/api/mahasiswaService";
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

export const useMahasiswa = (query = {}) => {
  return useQuery({
    queryKey: ["mahasiswa", query],
    queryFn: () => getAllMahasiswa(query),
    select: parsePagedResponse,
    placeholderData: keepPreviousData,
  });
};

export const useMahasiswaDetail = (nim) => {
  return useQuery({
    queryKey: ["mahasiswa", nim],
    queryFn: () => getMahasiswaByNim(nim),
    select: (res) => res?.data?.[0] || null,
    enabled: !!nim,
  });
};

export const useCreateMahasiswa = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createMahasiswa,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["mahasiswa"] });
      toastSuccess("Data berhasil ditambahkan");
    },
    onError: (err) => toastError(err.message),
  });
};

export const useUpdateMahasiswa = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }) => updateMahasiswa(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["mahasiswa"] });
      toastSuccess("Data berhasil diperbarui");
    },
    onError: (err) => toastError(err.message),
  });
};

export const useDeleteMahasiswa = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteMahasiswa,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["mahasiswa"] });
      toastSuccess("Data berhasil dihapus");
    },
    onError: (err) => toastError(err.message),
  });
};