import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Card from "@/Pages/Admin/Components/Card";
import Heading from "@/Pages/Admin/Components/Heading";
import Button from "@/Pages/Admin/Components/Button";
import TableFilterBar from "@/Pages/Admin/Components/TableFilterBar";
import PaginationControls from "@/Pages/Admin/Components/PaginationControls";
import {
  useMahasiswa,
  useCreateMahasiswa,
  useUpdateMahasiswa,
  useDeleteMahasiswa,
} from "@/Utils/Hooks/useMahasiswa";
import { useKelas } from "@/Utils/Hooks/useKelas";
import { useMataKuliah } from "@/Utils/Hooks/useMataKuliah";
import { confirmDelete, confirmUpdate } from "@/Utils/Helpers/SwalHelpers";
import { toastError } from "@/Utils/Helpers/ToastHelpers";
import { getCurrentUser, hasPermission } from "@/Utils/Helpers/PermissionHelpers";
import MahasiswaTable from "./MahasiswaTable";
import MahasiswaModal from "./MahasiswaModal";

const emptyForm = { nim: "", nama: "" };
const toArray = (res) => (Array.isArray(res) ? res : res?.data ?? []);

const Mahasiswa = () => {
  const navigate = useNavigate();
  const user = getCurrentUser();
  const canCreate = hasPermission(user, "mahasiswa:create");
  const canEdit = hasPermission(user, "mahasiswa:edit");
  const canDelete = hasPermission(user, "mahasiswa:delete");

  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(5);
  const [sortBy, setSortBy] = useState("nama");
  const [sortOrder, setSortOrder] = useState("asc");
  const [search, setSearch] = useState("");

  const { data: result = { data: [], total: 0 }, isLoading, error } = useMahasiswa({
    q: search,
    _sort: sortBy,
    _order: sortOrder,
    _page: page,
    _limit: limit,
  });

  const mahasiswa = toArray(result);
  const totalCount = result?.total ?? mahasiswa.length;
  const totalPages = Math.max(Math.ceil(totalCount / limit), 1);

  // Data penuh untuk hitung kolom "SKS Diambil" di MahasiswaTable
  const { data: kelasResult } = useKelas({ _page: 1, _limit: 1000 });
  const { data: mataKuliahResult } = useMataKuliah({ _page: 1, _limit: 1000 });
  const kelasList = toArray(kelasResult);
  const mataKuliahList = toArray(mataKuliahResult);

  const { mutate: createMahasiswa, isPending: isCreating } = useCreateMahasiswa();
  const { mutate: updateMahasiswa, isPending: isUpdating } = useUpdateMahasiswa();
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
    setForm({ nim: mhs.nim || "", nama: mhs.nama || "" });
    setEditId(mhs.id);
    setIsEdit(true);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditId(null);
    setIsEdit(false);
    setForm(emptyForm);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.nim.trim() || !form.nama.trim()) {
      toastError("NIM dan Nama wajib diisi!");
      return;
    }

    const payload = {
      nim: form.nim.trim(),
      nama: form.nama.trim(),
    };

    const duplicate = mahasiswa.some(
      (m) => m.nim === payload.nim && Number(m.id) !== Number(editId)
    );
    if (duplicate) {
      toastError("NIM sudah terdaftar!");
      return;
    }

    if (isEdit) {
      confirmUpdate(() => {
        updateMahasiswa(
          { id: editId, data: payload },
          { onSuccess: closeModal }
        );
      });
    } else {
      createMahasiswa(payload, { onSuccess: closeModal });
    }
  };

  const handleDelete = (id) => {
    confirmDelete(() => {
      deleteMahasiswa(id);
    });
  };

  const handlePrev = () => setPage((prev) => Math.max(prev - 1, 1));
  const handleNext = () => setPage((prev) => Math.min(prev + 1, totalPages));

  return (
    <Card>
      <div className="flex justify-between items-center mb-4">
        <Heading as="h2" className="mb-0 text-left text-blue-700">
          Daftar Mahasiswa
        </Heading>
        {canCreate && (
          <Button onClick={openAddModal}>+ Tambah Mahasiswa</Button>
        )}
      </div>

      <TableFilterBar
        search={search}
        onSearchChange={(val) => {
          setSearch(val);
          setPage(1);
        }}
        searchPlaceholder="Cari nama/NIM..."
        sortBy={sortBy}
        onSortByChange={(val) => {
          setSortBy(val);
          setPage(1);
        }}
        sortOptions={[
          { value: "nama", label: "Sort by Nama" },
          { value: "nim", label: "Sort by NIM" },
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

      {error && (
        <p className="text-sm text-red-600 mb-3">
          {error?.message || "Gagal memuat data mahasiswa."}
        </p>
      )}

      {isLoading ? (
        <p className="text-sm text-gray-500 py-8 text-center">
          Memuat data mahasiswa...
        </p>
      ) : (
        <MahasiswaTable
          data={mahasiswa}
          kelasList={kelasList}
          mataKuliahList={mataKuliahList}
          onDetail={(nim) => navigate(`/admin/mahasiswa/${nim}`)}
          onEdit={canEdit ? handleEdit : undefined}
          onDelete={canDelete ? handleDelete : undefined}
        />
      )}

      <PaginationControls
        page={page}
        totalPages={totalPages}
        totalCount={totalCount}
        onPrev={handlePrev}
        onNext={handleNext}
      />

      <MahasiswaModal
        isOpen={isModalOpen}
        isEdit={isEdit}
        form={form}
        onChange={handleChange}
        onClose={closeModal}
        onSubmit={handleSubmit}
        isSubmitting={isCreating || isUpdating}
      />
    </Card>
  );
};

export default Mahasiswa;