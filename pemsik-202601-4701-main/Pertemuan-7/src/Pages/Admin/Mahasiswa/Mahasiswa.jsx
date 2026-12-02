import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Card from "@/Pages/Admin/Components/Card";
import Heading from "@/Pages/Admin/Components/Heading";
import Button from "@/Pages/Admin/Components/Button";
import MahasiswaTable from "./MahasiswaTable";
import MahasiswaModal from "./MahasiswaModal";
import {
  getAllMahasiswa,
  createMahasiswa,
  updateMahasiswa,
  deleteMahasiswa,
} from "@/api/mahasiswaService";
import { confirmDelete, confirmUpdate } from "@/Utils/Helpers/SwalHelpers";
import { toastSuccess, toastError } from "@/Utils/Helpers/ToastHelpers";
import { getCurrentUser, hasPermission } from "@/Utils/Helpers/PermissionHelpers";

const emptyForm = { nim: "", nama: "" };

const Mahasiswa = () => {
  const navigate = useNavigate();

  // Izin user yang sedang login
  const user = getCurrentUser();
  const canCreate = hasPermission(user, "mahasiswa:create");
  const canEdit = hasPermission(user, "mahasiswa:edit");
  const canDelete = hasPermission(user, "mahasiswa:delete");

  const [mahasiswa, setMahasiswa] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editId, setEditId] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEdit, setIsEdit] = useState(false);

  // GET: ambil semua data mahasiswa dari API
  useEffect(() => {
    const fetchMahasiswa = async () => {
      try {
        const res = await getAllMahasiswa();
        setMahasiswa(res.data);
      } catch (err) {
        toastError(err.message);
      }
    };
    fetchMahasiswa();
  }, []);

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

  // DELETE
  const handleDelete = (nim) => {
    const target = mahasiswa.find((mhs) => mhs.nim === nim);
    if (!target) return;

    confirmDelete(async () => {
      try {
        await deleteMahasiswa(target.id);
        setMahasiswa((prev) => prev.filter((mhs) => mhs.id !== target.id));
        toastSuccess("Data berhasil dihapus");
      } catch (err) {
        toastError(err.message);
      }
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

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.nim.trim() || !form.nama.trim()) {
      toastError("NIM dan Nama wajib diisi");
      return;
    }

    // PUT: edit data
    if (isEdit) {
      confirmUpdate(async () => {
        try {
          const res = await updateMahasiswa(editId, form);
          setMahasiswa((prev) =>
            prev.map((mhs) => (mhs.id === editId ? res.data : mhs))
          );
          toastSuccess("Data berhasil diperbarui");
          closeModal();
        } catch (err) {
          toastError(err.message);
        }
      });
      return;
    }

    if (mahasiswa.some((mhs) => mhs.nim === form.nim)) {
      toastError("NIM sudah terdaftar!");
      return;
    }

    // POST: tambah data
    try {
      const res = await createMahasiswa(form);
      setMahasiswa((prev) => [...prev, res.data]);
      toastSuccess("Data berhasil ditambahkan");
      closeModal();
    } catch (err) {
      toastError(err.message);
    }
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