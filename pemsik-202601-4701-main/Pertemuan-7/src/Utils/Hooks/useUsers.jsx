import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getAllUsers, updateUser } from "@/Api/userService";
import { getCurrentUser } from "@/Utils/Helpers/PermissionHelpers";
import { toastSuccess, toastError } from "@/Utils/Helpers/ToastHelpers";

export const useUsers = () => {
  return useQuery({
    queryKey: ["users"],
    queryFn: getAllUsers,
    select: (res) => res?.data ?? [],
  });
};

export const useUpdateUser = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }) => updateUser(id, data),
    onSuccess: (res, variables) => {
      queryClient.invalidateQueries({ queryKey: ["users"] });

      // Jika user yang sedang login ikut diubah, sinkronkan localStorage
      const currentUser = getCurrentUser();
      if (currentUser && Number(currentUser.id) === Number(variables.id)) {
        localStorage.setItem("user", JSON.stringify(res.data));
      }

      toastSuccess("Role dan permission user berhasil diperbarui");
    },
    onError: (err) => toastError(err.message),
  });
};