import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Card from "@/Pages/Admin/Components/Card";
import Heading from "@/Pages/Admin/Components/Heading";
import Button from "@/Pages/Admin/Components/Button";
import TableFilterBar from "@/Pages/Admin/Components/TableFilterBar";
import PaginationControls from "@/Pages/Admin/Components/PaginationControls";
import MataKuliahTable from "./MataKuliahTable";
import MataKuliahModal from "./MataKuliahModal";
import {
  useMataKuliah,
  useCreateMataKuliah,
  useUpdateMataKuliah,
  useDeleteMataKuliah,
} from "@/Utils/Hooks/useMataKuliah";
import { useDosen } from "@/Utils/Hooks/useDosen";
import { confirmDelete, confirmUpdate } from "@/Utils/Helpers/SwalHelpers";
import { toastError } from "@/Utils/Helpers/ToastHelpers";
import { getCurrentUser, hasPermission } from "@/Utils/Helpers/PermissionHelpers";

const emptyForm = { kode: "", nama: "", sks: "", semester: "", dosenId: "" };

const MataKuliah = () => {
  const navigate = useNavigate();

  const user = getCurrentUser();
  const canCreate = hasPermission(user, "mata-kuliah:create");
  const canEdit = hasPermission(user, "mata-kuliah:edit");
  const canDelete = hasPermission(user, "mata-kuliah:delete");

  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(5);
  const [sortBy, setSortBy] = useState("nama");
  const [sortOrder, setSortOrder] = useState("asc");
  const [search, setSearch] = useState("");

  const {
    data: result = { data: [], total: 0 },
    isLoading,
    error,
  } = useMataKuliah({
    q: search,
    _sort: sortBy,
    _order: sortOrder,
    _page: page,
    _limit: limit,
  });

  const { data: mataKuliah = [] } = result;
  const totalCount = result.total;
  const totalPages = Math.ceil(totalCount / limit);

  const { data: dosenResult = { data: [] }, isLoading: isLoadingDosen } =
    useDosen({ _page: 1, _limit: 1000 });
  const dosenList = Array.isArray(dosenResult)
    ? dosenResult
    : dosenResult?.data ?? [];

  const { mutate: createMataKuliah } = useCreateMataKuliah();
  const { mutate: updateMataKuliah } = useUpdateMataKuliah();
  const { mutate: deleteMataKuliah } = useDeleteMataKuliah();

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

  const handleEdit = (mk) => {
    setForm({
      kode: mk.kode,
      nama: mk.nama,
      sks: String(mk.sks),
      semester: String(mk.semester),
      dosenId: String(mk.dosenId),
    });
    setEditId(mk.id);
    setIsEdit(true);
    setIsModalOpen(true);
  };

  const handleDelete = (id) => {
    confirmDelete(() => {
      deleteMataKuliah(id);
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

    if (
      !form.kode.trim() ||
      !form.nama.trim() ||
      !form.sks ||
      !form.semester ||
      !form.dosenId
    ) {
      toastError("Semua field wajib diisi");
      return;
    }

    const payload = {
      kode: form.kode.trim(),
      nama: form.nama.trim(),
      sks: Number(form.sks),
      semester: Number(form.semester),
      dosenId: Number(form.dosenId),
    };

    if (isEdit) {
      confirmUpdate(() => {
        updateMataKuliah(
          { id: editId, data: payload },
          { onSuccess: () => closeModal() }
        );
      });
      return;
    }

    if (mataKuliah.some((mk) => mk.kode === payload.kode)) {
      toastError("Kode mata kuliah sudah terdaftar!");
      return;
    }

    createMataKuliah(payload, { onSuccess: () => closeModal() });
  };

  const handlePrev = () => setPage((prev) => Math.max(prev - 1, 1));
  const handleNext = () => setPage((prev) => Math.min(prev + 1, totalPages));

  return (
    <Card>
      <div className="flex justify-between items-center mb-4">
        <Heading as="h2" className="mb-0 text-left">
          Daftar Mata Kuliah
        </Heading>
        {canCreate && (
          <Button onClick={openAddModal}>+ Tambah Mata Kuliah</Button>
        )}
      </div>

      <TableFilterBar
        search={search}
        onSearchChange={(val) => {
          setSearch(val);
          setPage(1);
        }}
        searchPlaceholder="Cari kode atau nama mata kuliah..."
        sortBy={sortBy}
        onSortByChange={(val) => {
          setSortBy(val);
          setPage(1);
        }}
        sortOptions={[
          { value: "nama", label: "Sort by Nama" },
          { value: "kode", label: "Sort by Kode" },
          { value: "sks", label: "Sort by SKS" },
          { value: "semester", label: "Sort by Semester" },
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

      <MataKuliahTable
        data={mataKuliah}
        dosenList={dosenList}
        loading={isLoading || isLoadingDosen}
        error={error?.message || ""}
        onEdit={canEdit ? handleEdit : undefined}
        onDelete={canDelete ? handleDelete : undefined}
        onDetail={(id) => navigate(`/admin/mata-kuliah/${id}`)}
      />

      <PaginationControls
        page={page}
        totalPages={totalPages}
        totalCount={totalCount}
        onPrev={handlePrev}
        onNext={handleNext}
      />

      <MataKuliahModal
        isOpen={isModalOpen}
        isEdit={isEdit}
        form={form}
        dosenList={dosenList}
        onChange={handleChange}
        onClose={closeModal}
        onSubmit={handleSubmit}
      />
    </Card>
  );
};

export default MataKuliah;