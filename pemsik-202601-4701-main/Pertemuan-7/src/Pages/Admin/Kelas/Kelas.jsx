import { useState } from "react";
import Card from "@/Pages/Admin/Components/Card";
import Heading from "@/Pages/Admin/Components/Heading";
import Button from "@/Pages/Admin/Components/Button";
import {
  useKelas,
  useStoreKelas,
  useUpdateKelas,
  useDeleteKelas,
} from "@/Utils/Hooks/useKelas";
import { useMahasiswa } from "@/Utils/Hooks/useMahasiswa";
import { useDosen } from "@/Utils/Hooks/useDosen";
import { useMataKuliah } from "@/Utils/Hooks/useMataKuliah";
import { confirmDelete, confirmUpdate } from "@/Utils/Helpers/SwalHelpers";
import { toastError } from "@/Utils/Helpers/ToastHelpers";
import { getCurrentUser, hasPermission } from "@/Utils/Helpers/PermissionHelpers";
import KelasTable from "./KelasTable";
import KelasModal from "./KelasModal";

const Kelas = () => {
  const user = getCurrentUser();
  const canCreate = hasPermission(user, "kelas:create");
  const canEdit = hasPermission(user, "kelas:edit");
  const canDelete = hasPermission(user, "kelas:delete");

  const { data: kelas = [], isLoading } = useKelas();
  const { data: mahasiswaList = [] } = useMahasiswa();
  const { data: dosenList = [] } = useDosen();
  const { data: mataKuliahList = [] } = useMataKuliah();

  const { mutate: storeKelas } = useStoreKelas();
  const { mutate: updateKelas } = useUpdateKelas();
  const { mutate: deleteKelas } = useDeleteKelas();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedKelas, setSelectedKelas] = useState(null);

  const handleOpenAdd = () => {
    setSelectedKelas(null);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (item) => {
    setSelectedKelas(item);
    setIsModalOpen(true);
  };

  const handleSubmit = (formData) => {
    if (
      !formData.kode_kelas.trim() ||
      !formData.nama_kelas.trim() ||
      !formData.ruang.trim() ||
      !formData.hari ||
      !formData.mata_kuliah_id ||
      !formData.dosen_id
    ) {
      toastError("Semua field wajib diisi");
      return;
    }

    const payload = {
      kode_kelas: formData.kode_kelas.trim(),
      nama_kelas: formData.nama_kelas.trim(),
      hari: formData.hari,
      ruang: formData.ruang.trim(),
      kapasitas: Number(formData.kapasitas || 40),
      mata_kuliah_id: Number(formData.mata_kuliah_id),
      dosen_id: Number(formData.dosen_id),
      mahasiswa_ids: formData.mahasiswa_ids || [],
    };

    if (selectedKelas) {
      confirmUpdate(() => {
        updateKelas(
          { id: selectedKelas.id, data: payload },
          { onSuccess: () => setIsModalOpen(false) }
        );
      });
    } else {
      storeKelas(payload, { onSuccess: () => setIsModalOpen(false) });
    }
  };

  const handleDelete = (id) => {
    confirmDelete(() => {
      deleteKelas(id);
    });
  };

  return (
    <Card>
      <div className="flex justify-between items-center mb-4">
        <Heading as="h2" className="mb-0 text-left text-blue-700">
          Daftar Kelas
        </Heading>
        {canCreate && (
          <Button onClick={handleOpenAdd}>+ Tambah Kelas</Button>
        )}
      </div>

      {isLoading ? (
        <p className="text-sm text-gray-500 py-8 text-center">
          Memuat data kelas...
        </p>
      ) : (
        <KelasTable
          data={kelas}
          dosenList={dosenList}
          mataKuliahList={mataKuliahList}
          onEdit={canEdit ? handleOpenEdit : undefined}
          onDelete={canDelete ? handleDelete : undefined}
        />
      )}

      <KelasModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleSubmit}
        selectedData={selectedKelas}
        kelasList={kelas}
        mahasiswaList={mahasiswaList}
        mataKuliahList={mataKuliahList}
        dosenList={dosenList}
      />
    </Card>
  );
};

export default Kelas;