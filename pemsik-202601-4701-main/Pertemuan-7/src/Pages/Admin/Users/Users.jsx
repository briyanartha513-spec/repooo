import { useState } from "react";
import Card from "@/Pages/Admin/Components/Card";
import Heading from "@/Pages/Admin/Components/Heading";
import { useUsers, useUpdateUser } from "@/Utils/Hooks/useUsers";
import { confirmUpdate } from "@/Utils/Helpers/SwalHelpers";
import UserPermissionModal from "./UserPermissionModal";

const Users = () => {
  const { data: users = [], isLoading } = useUsers();
  const { mutate: updateUser } = useUpdateUser();

  const [selectedUser, setSelectedUser] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleOpenEdit = (usr) => {
    setSelectedUser(usr);
    setIsModalOpen(true);
  };

  const handleSave = (payload) => {
    confirmUpdate(() => {
      updateUser(
        { id: selectedUser.id, data: payload },
        { onSuccess: () => setIsModalOpen(false) }
      );
    });
  };

  return (
    <Card>
      <div className="mb-4">
        <Heading as="h2" className="mb-0 text-left">
          Manajemen User (Role &amp; Permission)
        </Heading>
        <p className="text-xs text-gray-500 mt-1">
          Atur role dan hak akses setiap pengguna
        </p>
      </div>

      {isLoading ? (
        <p className="text-sm text-gray-500 py-6">Memuat data user...</p>
      ) : (
        <div className="overflow-x-auto rounded-lg border border-gray-200">
          <table className="w-full text-sm text-left">
            <thead className="bg-blue-700 text-white">
              <tr>
                <th className="py-3 px-4 font-semibold">Nama</th>
                <th className="py-3 px-4 font-semibold">Email</th>
                <th className="py-3 px-4 font-semibold">Role</th>
                <th className="py-3 px-4 font-semibold">Permission</th>
                <th className="py-3 px-4 font-semibold text-center">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {users.map((usr, idx) => (
                <tr key={usr.id} className={idx % 2 === 1 ? "bg-gray-50" : "bg-white"}>
                  <td className="py-3 px-4 font-medium">{usr.nama}</td>
                  <td className="py-3 px-4 text-gray-600">{usr.email}</td>
                  <td className="py-3 px-4">
                    <span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-blue-100 text-blue-700 capitalize">
                      {usr.role || "Belum ada"}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-gray-600">
                    {(usr.permissions || []).length} izin
                  </td>
                  <td className="py-3 px-4 text-center">
                    <button
                      onClick={() => handleOpenEdit(usr)}
                      className="px-3 py-1.5 text-xs font-medium bg-amber-500 hover:bg-amber-600 text-white rounded"
                    >
                      Ubah Role &amp; Permission
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <UserPermissionModal
        isOpen={isModalOpen}
        user={selectedUser}
        onClose={() => setIsModalOpen(false)}
        onSave={handleSave}
      />
    </Card>
  );
};

export default Users;