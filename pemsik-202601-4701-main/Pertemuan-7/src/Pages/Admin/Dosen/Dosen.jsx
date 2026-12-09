import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Card from "@/Pages/Admin/Components/Card";
import Heading from "@/Pages/Admin/Components/Heading";
import Button from "@/Pages/Admin/Components/Button";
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

  const { data: dosen = [], isLoading, error } = useDosen();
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

  return (
    <Card>
      <div className="flex justify-between items-center mb-4">
        <Heading as="h2" className="mb-0 text-left">
          Daftar Dosen
        </Heading>
        {canCreate && <Button onClick={openAddModal}>+ Tambah Dosen</Button>}
      </div>

      <DosenTable
        data={dosen}
        loading={isLoading}
        error={error?.message || ""}
        onEdit={canEdit ? handleEdit : undefined}
        onDelete={canDelete ? handleDelete : undefined}
        onDetail={(id) => navigate(`/admin/dosen/${id}`)}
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