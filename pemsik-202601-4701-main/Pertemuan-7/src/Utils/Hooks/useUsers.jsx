import { useQuery, useMutation, useQueryClient, keepPreviousData } from "@tanstack/react-query";
import { getAllUsers, updateUser } from "@/api/userService";
import { getCurrentUser } from "@/Utils/Helpers/PermissionHelpers";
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

export const useUsers = (query = {}) => {
  return useQuery({
    queryKey: ["users", query],
    queryFn: () => getAllUsers(query),
    select: parsePagedResponse,
    placeholderData: keepPreviousData,
  });
};

export const useUpdateUser = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }) => updateUser(id, data),
    onSuccess: (res, variables) => {
      queryClient.invalidateQueries({ queryKey: ["users"] });

      const currentUser = getCurrentUser();
      if (currentUser && Number(currentUser.id) === Number(variables.id)) {
        localStorage.setItem("user", JSON.stringify(res.data));
      }

      toastSuccess("Role dan permission user berhasil diperbarui");
    },
    onError: (err) => toastError(err.message),
  });
};