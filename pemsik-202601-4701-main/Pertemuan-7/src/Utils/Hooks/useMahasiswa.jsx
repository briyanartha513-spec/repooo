import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getAllMahasiswa,
  getMahasiswaByNim,
  createMahasiswa,
  updateMahasiswa,
  deleteMahasiswa,
} from "@/Api/mahasiswaService";
import { toastSuccess, toastError } from "@/Utils/Helpers/ToastHelpers";

export const useMahasiswa = () => {
  return useQuery({
    queryKey: ["mahasiswa"],
    queryFn: getAllMahasiswa,
    select: (res) => res?.data ?? [],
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