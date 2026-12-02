import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Card from "@/Pages/Admin/Components/Card";
import Heading from "@/Pages/Admin/Components/Heading";
import Button from "@/Pages/Admin/Components/Button";
import MataKuliahTable from "./MataKuliahTable";
import MataKuliahModal from "./MataKuliahModal";
import {
  getAllMataKuliah,
  createMataKuliah,
  updateMataKuliah,
  deleteMataKuliah,
} from "@/api/mataKuliahService";
import { getAllDosen } from "@/api/dosenService";
import { confirmDelete, confirmUpdate } from "@/Utils/Helpers/SwalHelpers";
import { toastSuccess, toastError } from "@/Utils/Helpers/ToastHelpers";
import { getCurrentUser, hasPermission } from "@/Utils/Helpers/PermissionHelpers";

const emptyForm = { kode: "", nama: "", sks: "", semester: "", dosenId: "" };

const MataKuliah = () => {
  const navigate = useNavigate();

  // Izin user yang sedang login
  const user = getCurrentUser();
  const canCreate = hasPermission(user, "mata-kuliah:create");
  const canEdit = hasPermission(user, "mata-kuliah:edit");
  const canDelete = hasPermission(user, "mata-kuliah:delete");

  const [mataKuliah, setMataKuliah] = useState([]);
  const [dosenList, setDosenList] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editId, setEditId] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEdit, setIsEdit] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // GET: ambil mata kuliah + dosen (untuk dropdown dan nama pengampu)
  const fetchData = async () => {
    try {
      setLoading(true);
      setError("");
      const [resMk, resDosen] = await Promise.all([
        getAllMataKuliah(),
        getAllDosen(),
      ]);
      setMataKuliah(resMk.data);
      setDosenList(resDosen.data);
    } catch (err) {
      setError(err.message);
      toastError("Gagal memuat data mata kuliah");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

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

  // DELETE
  const handleDelete = (id) => {
    confirmDelete(async () => {
      try {
        await deleteMataKuliah(id);
        setMataKuliah((prev) => prev.filter((mk) => mk.id !== id));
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

    // PUT: edit data
    if (isEdit) {
      confirmUpdate(async () => {
        try {
          const res = await updateMataKuliah(editId, payload);
          setMataKuliah((prev) =>
            prev.map((mk) => (mk.id === editId ? res.data : mk))
          );
          toastSuccess("Data berhasil diperbarui");
          closeModal();
        } catch (err) {
          toastError(err.message);
        }
      });
      return;
    }

    if (mataKuliah.some((mk) => mk.kode === payload.kode)) {
      toastError("Kode mata kuliah sudah terdaftar!");
      return;
    }

    // POST: tambah data
    try {
      const res = await createMataKuliah(payload);
      setMataKuliah((prev) => [...prev, res.data]);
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
          Daftar Mata Kuliah
        </Heading>
        {canCreate && (
          <Button onClick={openAddModal}>+ Tambah Mata Kuliah</Button>
        )}
      </div>

      <MataKuliahTable
        data={mataKuliah}
        dosenList={dosenList}
        loading={loading}
        error={error}
        onEdit={canEdit ? handleEdit : undefined}
        onDelete={canDelete ? handleDelete : undefined}
        onDetail={(id) => navigate(`/admin/mata-kuliah/${id}`)}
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