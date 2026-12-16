import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Card from "@/Pages/Admin/Components/Card";
import Heading from "@/Pages/Admin/Components/Heading";
import Button from "@/Pages/Admin/Components/Button";
import MahasiswaTable from "./MahasiswaTable";
import MahasiswaModal from "./MahasiswaModal";
import {
  useMahasiswa,
  useCreateMahasiswa,
  useUpdateMahasiswa,
  useDeleteMahasiswa,
} from "@/Utils/Hooks/useMahasiswa";
import { confirmDelete, confirmUpdate } from "@/Utils/Helpers/SwalHelpers";
import { toastError } from "@/Utils/Helpers/ToastHelpers";
import { getCurrentUser, hasPermission } from "@/Utils/Helpers/PermissionHelpers";

const emptyForm = { nim: "", nama: "" };

const Mahasiswa = () => {
  const navigate = useNavigate();

  const user = getCurrentUser();
  const canCreate = hasPermission(user, "mahasiswa:create");
  const canEdit = hasPermission(user, "mahasiswa:edit");
  const canDelete = hasPermission(user, "mahasiswa:delete");

  // State Pagination, Sort, dan Search
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(5);
  const [sortBy, setSortBy] = useState("nama");
  const [sortOrder, setSortOrder] = useState("asc");
  const [search, setSearch] = useState("");

  const {
    data: result = { data: [], total: 0 },
    isLoading: isLoadingMahasiswa,
  } = useMahasiswa({
    q: search,
    _sort: sortBy,
    _order: sortOrder,
    _page: page,
    _limit: limit,
  });

  const { data: mahasiswa = [] } = result;
  const totalCount = result.total;
  const totalPages = Math.ceil(totalCount / limit);

  const { mutate: createMahasiswa } = useCreateMahasiswa();
  const { mutate: updateMahasiswa } = useUpdateMahasiswa();
  const { mutate: deleteMahasiswa } = useDeleteMahasiswa();

  const [form, setForm] = useState(emptyForm);
  const [editId, setEditId] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEdit, setIsEdit] = useState(false);

  const openAddModal = () => {
    setForm(emptyForm);
    setEditId(null);
    setIsEdit(false);
    setIsModalOpen(true);
  };

  const handleEdit = (mhs) => {
    setForm({ nim: mhs.nim, nama: mhs.nama });
    setEditId(mhs.id);
    setIsEdit(true);
    setIsModalOpen(true);
  };

  const handleDelete = (nim) => {
    const target = mahasiswa.find((mhs) => mhs.nim === nim);
    if (!target) return;

    confirmDelete(() => {
      deleteMahasiswa(target.id);
    });
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const closeModal = () => {
    setForm(emptyForm);
    setEditId(null);
    setIsEdit(false);
    setIsModalOpen(false);
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!form.nim.trim() || !form.nama.trim()) {
      toastError("NIM dan Nama wajib diisi");
      return;
    }

    if (isEdit) {
      confirmUpdate(() => {
        updateMahasiswa(
          { id: editId, data: form },
          { onSuccess: () => closeModal() }
        );
      });
      return;
    }

    if (mahasiswa.some((mhs) => mhs.nim === form.nim)) {
      toastError("NIM sudah terdaftar!");
      return;
    }

    createMahasiswa(form, { onSuccess: () => closeModal() });
  };

  const handlePrev = () => setPage((prev) => Math.max(prev - 1, 1));
  const handleNext = () => setPage((prev) => Math.min(prev + 1, totalPages));

  return (
    <Card>
      <div className="flex justify-between items-center mb-4">
        <Heading as="h2" className="mb-0 text-left">
          Daftar Mahasiswa
        </Heading>
        {canCreate && (
          <Button onClick={openAddModal}>+ Tambah Mahasiswa</Button>
        )}
      </div>

      {/* Filter: Search, Sort, dan Per Page */}
      <div className="flex flex-wrap gap-2 mb-4">
        <input
          type="text"
          placeholder="Cari nama/NIM..."
          className="border px-3 py-1.5 rounded flex-grow"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
        />

        <select
          value={sortBy}
          onChange={(e) => {
            setSortBy(e.target.value);
            setPage(1);
          }}
          className="border px-3 py-1.5 rounded"
        >
          <option value="nama">Sort by Nama</option>
          <option value="nim">Sort by NIM</option>
        </select>

        <select
          value={sortOrder}
          onChange={(e) => {
            setSortOrder(e.target.value);
            setPage(1);
          }}
          className="border px-3 py-1.5 rounded"
        >
          <option value="asc">Asc</option>
          <option value="desc">Desc</option>
        </select>

        <select
          value={limit}
          onChange={(e) => {
            setLimit(Number(e.target.value));
            setPage(1);
          }}
          className="border px-3 py-1.5 rounded"
        >
          <option value={5}>5 / halaman</option>
          <option value={10}>10 / halaman</option>
          <option value={25}>25 / halaman</option>
        </select>
      </div>

      <MahasiswaTable
        data={mahasiswa}
        isLoading={isLoadingMahasiswa}
        onEdit={canEdit ? handleEdit : undefined}
        onDelete={canDelete ? handleDelete : undefined}
        onDetail={(nim) => navigate(`/admin/mahasiswa/${nim}`)}
      />

      {/* Navigasi Pagination */}
      <div className="flex justify-between items-center mt-4">
        <p className="text-sm text-gray-600">
          Halaman {totalPages === 0 ? 0 : page} dari {totalPages} (Total: {totalCount} data)
        </p>
        <div className="flex gap-2">
          <button
            className="px-3 py-1 bg-gray-200 hover:bg-gray-300 rounded disabled:opacity-50"
            onClick={handlePrev}
            disabled={page === 1 || totalPages === 0}
          >
            Prev
          </button>
          <button
            className="px-3 py-1 bg-gray-200 hover:bg-gray-300 rounded disabled:opacity-50"
            onClick={handleNext}
            disabled={page >= totalPages || totalPages === 0}
          >
            Next
          </button>
        </div>
      </div>

      <MahasiswaModal
        isOpen={isModalOpen}
        isEdit={isEdit}
        form={form}
        onChange={handleChange}
        onClose={closeModal}
        onSubmit={handleSubmit}
      />
    </Card>
  );
};

export default Mahasiswa;