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

  const { data: mahasiswa = [] } = useMahasiswa();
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

      <MahasiswaTable
        data={mahasiswa}
        onEdit={canEdit ? handleEdit : undefined}
        onDelete={canDelete ? handleDelete : undefined}
        onDetail={(nim) => navigate(`/admin/mahasiswa/${nim}`)}
      />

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