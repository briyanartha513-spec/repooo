import { useState } from "react";
import Card from "@/Pages/Admin/Components/Card";
import Heading from "@/Pages/Admin/Components/Heading";
import TableFilterBar from "@/Pages/Admin/Components/TableFilterBar";
import PaginationControls from "@/Pages/Admin/Components/PaginationControls";
import { useUsers, useUpdateUser } from "@/Utils/Hooks/useUsers";
import { confirmUpdate } from "@/Utils/Helpers/SwalHelpers";
import UserPermissionModal from "./UserPermissionModal";

const Users = () => {
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(5);
  const [sortBy, setSortBy] = useState("nama");
  const [sortOrder, setSortOrder] = useState("asc");
  const [search, setSearch] = useState("");

  const { data: result = { data: [], total: 0 }, isLoading } = useUsers({
    q: search,
    _sort: sortBy,
    _order: sortOrder,
    _page: page,
    _limit: limit,
  });

  const users = Array.isArray(result) ? result : result?.data ?? [];
  const totalCount = result?.total ?? users.length;
  const totalPages = Math.ceil(totalCount / limit);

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

  const handlePrev = () => setPage((prev) => Math.max(prev - 1, 1));
  const handleNext = () => setPage((prev) => Math.min(prev + 1, totalPages));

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

      <TableFilterBar
        search={search}
        onSearchChange={(val) => {
          setSearch(val);
          setPage(1);
        }}
        searchPlaceholder="Cari nama, email, atau role..."
        sortBy={sortBy}
        onSortByChange={(val) => {
          setSortBy(val);
          setPage(1);
        }}
        sortOptions={[
          { value: "nama", label: "Sort by Nama" },
          { value: "email", label: "Sort by Email" },
          { value: "role", label: "Sort by Role" },
        ]}
        sortOrder={sortOrder}
        onSortOrderChange={(val) => {
          setSortOrder(val);
          setPage(1);
        }}
        limit={limit}
        onLimitChange={(val) => {
          setLimit(val);
          setPage(1);
        }}
      />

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
                <tr
                  key={usr.id}
                  className={idx % 2 === 1 ? "bg-gray-50" : "bg-white"}
                >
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

      <PaginationControls
        page={page}
        totalPages={totalPages}
        totalCount={totalCount}
        onPrev={handlePrev}
        onNext={handleNext}
      />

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