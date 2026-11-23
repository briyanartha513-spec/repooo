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

const emptyForm = { kode: "", nama: "", sks: "", semester: "", dosenId: "" };

const MataKuliah = () => {
  const navigate = useNavigate();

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