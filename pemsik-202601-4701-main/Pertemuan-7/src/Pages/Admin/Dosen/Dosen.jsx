import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Card from "@/Pages/Admin/Components/Card";
import Heading from "@/Pages/Admin/Components/Heading";
import Button from "@/Pages/Admin/Components/Button";
import DosenTable from "./DosenTable";
import DosenModal from "./DosenModal";
import {
  getAllDosen,
  createDosen,
  updateDosen,
  deleteDosen,
} from "@/api/dosenService";
import { confirmDelete, confirmUpdate } from "@/Utils/Helpers/SwalHelpers";
import { toastSuccess, toastError } from "@/Utils/Helpers/ToastHelpers";
import { getCurrentUser, hasPermission } from "@/Utils/Helpers/PermissionHelpers";

const emptyForm = { nidn: "", nama: "", email: "" };

const Dosen = () => {
  const navigate = useNavigate();

  // Izin user yang sedang login
  const user = getCurrentUser();
  const canCreate = hasPermission(user, "dosen:create");
  const canEdit = hasPermission(user, "dosen:edit");
  const canDelete = hasPermission(user, "dosen:delete");

  const [dosen, setDosen] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editId, setEditId] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEdit, setIsEdit] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // GET: ambil semua data dosen
  const fetchDosen = async () => {
    try {
      setLoading(true);
      setError("");
      const res = await getAllDosen();
      setDosen(res.data);
    } catch (err) {
      setError(err.message);
      toastError("Gagal memuat data dosen");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDosen();
  }, []);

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

  // DELETE
  const handleDelete = (id) => {
    confirmDelete(async () => {
      try {
        await deleteDosen(id);
        setDosen((prev) => prev.filter((dsn) => dsn.id !== id));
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

    if (!form.nidn.trim() || !form.nama.trim() || !form.email.trim()) {
      toastError("NIDN, Nama, dan Email wajib diisi");
      return;
    }

    // PUT: edit data
    if (isEdit) {
      confirmUpdate(async () => {
        try {
          const res = await updateDosen(editId, form);
          setDosen((prev) =>
            prev.map((dsn) => (dsn.id === editId ? res.data : dsn))
          );
          toastSuccess("Data berhasil diperbarui");
          closeModal();
        } catch (err) {
          toastError(err.message);
        }
      });
      return;
    }

    if (dosen.some((dsn) => dsn.nidn === form.nidn)) {
      toastError("NIDN sudah terdaftar!");
      return;
    }

    // POST: tambah data
    try {
      const res = await createDosen(form);
      setDosen((prev) => [...prev, res.data]);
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
          Daftar Dosen
        </Heading>
        {canCreate && <Button onClick={openAddModal}>+ Tambah Dosen</Button>}
      </div>

      <DosenTable
        data={dosen}
        loading={loading}
        error={error}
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