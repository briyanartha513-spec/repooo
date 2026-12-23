import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Card from "@/Pages/Admin/Components/Card";
import Heading from "@/Pages/Admin/Components/Heading";
import Button from "@/Pages/Admin/Components/Button";
import TableFilterBar from "@/Pages/Admin/Components/TableFilterBar";
import PaginationControls from "@/Pages/Admin/Components/PaginationControls";
import DosenTable from "./DosenTable";
import DosenModal from "./DosenModal";
import {
  useDosen,
  useCreateDosen,
  useUpdateDosen,
  useDeleteDosen,
} from "@/Utils/Hooks/useDosen";
import { confirmDelete, confirmUpdate } from "@/Utils/Helpers/SwalHelpers";
import { toastError } from "@/Utils/Helpers/ToastHelpers";
import { getCurrentUser, hasPermission } from "@/Utils/Helpers/PermissionHelpers";

const emptyForm = { nidn: "", nama: "", email: "" };

const Dosen = () => {
  const navigate = useNavigate();

  const user = getCurrentUser();
  const canCreate = hasPermission(user, "dosen:create");
  const canEdit = hasPermission(user, "dosen:edit");
  const canDelete = hasPermission(user, "dosen:delete");

  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(5);
  const [sortBy, setSortBy] = useState("nama");
  const [sortOrder, setSortOrder] = useState("asc");
  const [search, setSearch] = useState("");

  const {
    data: result = { data: [], total: 0 },
    isLoading,
    error,
  } = useDosen({
    q: search,
    _sort: sortBy,
    _order: sortOrder,
    _page: page,
    _limit: limit,
  });

  const { data: dosen = [] } = result;
  const totalCount = result.total;
  const totalPages = Math.ceil(totalCount / limit);

  const { mutate: createDosen } = useCreateDosen();
  const { mutate: updateDosen } = useUpdateDosen();
  const { mutate: deleteDosen } = useDeleteDosen();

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

  const handleEdit = (dsn) => {
    setForm({ nidn: dsn.nidn, nama: dsn.nama, email: dsn.email });
    setEditId(dsn.id);
    setIsEdit(true);
    setIsModalOpen(true);
  };

  const handleDelete = (id) => {
    confirmDelete(() => {
      deleteDosen(id);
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

    if (!form.nidn.trim() || !form.nama.trim() || !form.email.trim()) {
      toastError("NIDN, Nama, dan Email wajib diisi");
      return;
    }

    if (isEdit) {
      confirmUpdate(() => {
        updateDosen(
          { id: editId, data: form },
          { onSuccess: () => closeModal() }
        );
      });
      return;
    }

    if (dosen.some((dsn) => dsn.nidn === form.nidn)) {
      toastError("NIDN sudah terdaftar!");
      return;
    }

    createDosen(form, { onSuccess: () => closeModal() });
  };

  const handlePrev = () => setPage((prev) => Math.max(prev - 1, 1));
  const handleNext = () => setPage((prev) => Math.min(prev + 1, totalPages));

  return (
    <Card>
      <div className="flex justify-between items-center mb-4">
        <Heading as="h2" className="mb-0 text-left">
          Daftar Dosen
        </Heading>
        {canCreate && <Button onClick={openAddModal}>+ Tambah Dosen</Button>}
      </div>

      <TableFilterBar
        search={search}
        onSearchChange={(val) => {
          setSearch(val);
          setPage(1);
        }}
        searchPlaceholder="Cari nama, NIDN, atau email..."
        sortBy={sortBy}
        onSortByChange={(val) => {
          setSortBy(val);
          setPage(1);
        }}
        sortOptions={[
          { value: "nama", label: "Sort by Nama" },
          { value: "nidn", label: "Sort by NIDN" },
          { value: "email", label: "Sort by Email" },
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

      <DosenTable
        data={dosen}
        loading={isLoading}
        error={error?.message || ""}
        onEdit={canEdit ? handleEdit : undefined}
        onDelete={canDelete ? handleDelete : undefined}
        onDetail={(id) => navigate(`/admin/dosen/${id}`)}
      />

      <PaginationControls
        page={page}
        totalPages={totalPages}
        totalCount={totalCount}
        onPrev={handlePrev}
        onNext={handleNext}
      />

      <DosenModal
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

export default Dosen;