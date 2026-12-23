import { useState } from "react";
import Card from "@/Pages/Admin/Components/Card";
import Heading from "@/Pages/Admin/Components/Heading";
import Button from "@/Pages/Admin/Components/Button";
import TableFilterBar from "@/Pages/Admin/Components/TableFilterBar";
import PaginationControls from "@/Pages/Admin/Components/PaginationControls";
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

const toArray = (res) => (Array.isArray(res) ? res : res?.data ?? []);

const Kelas = () => {
  const user = getCurrentUser();
  const canCreate = hasPermission(user, "kelas:create");
  const canEdit = hasPermission(user, "kelas:edit");
  const canDelete = hasPermission(user, "kelas:delete");

  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(5);
  const [sortBy, setSortBy] = useState("nama_kelas");
  const [sortOrder, setSortOrder] = useState("asc");
  const [search, setSearch] = useState("");

  const { data: kelasResult = { data: [], total: 0 }, isLoading } = useKelas({
    q: search,
    _sort: sortBy,
    _order: sortOrder,
    _page: page,
    _limit: limit,
  });

  const kelas = toArray(kelasResult);
  const totalCount = kelasResult?.total ?? kelas.length;
  const totalPages = Math.ceil(totalCount / limit);

  // Semua kelas untuk validasi aturan 1 MK = 1 Dosen & total SKS di modal
  const { data: allKelasResult } = useKelas({ _page: 1, _limit: 1000 });
  const { data: mahasiswaResult } = useMahasiswa({ _page: 1, _limit: 1000 });
  const { data: dosenResult } = useDosen({ _page: 1, _limit: 1000 });
  const { data: mataKuliahResult } = useMataKuliah({ _page: 1, _limit: 1000 });

  const allKelasList = toArray(allKelasResult);
  const mahasiswaList = toArray(mahasiswaResult);
  const dosenList = toArray(dosenResult);
  const mataKuliahList = toArray(mataKuliahResult);

  const {
    mutate: storeKelas,
    isPending: isCreating,
  } = useStoreKelas();
  const {
    mutate: updateKelas,
    isPending: isUpdating,
  } = useUpdateKelas();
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
      mahasiswa_ids: (formData.mahasiswa_ids || []).map(Number),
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

  const handlePrev = () => setPage((prev) => Math.max(prev - 1, 1));
  const handleNext = () => setPage((prev) => Math.min(prev + 1, totalPages));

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

      <TableFilterBar
        search={search}
        onSearchChange={(val) => {
          setSearch(val);
          setPage(1);
        }}
        searchPlaceholder="Cari kode, nama kelas, hari, atau ruang..."
        sortBy={sortBy}
        onSortByChange={(val) => {
          setSortBy(val);
          setPage(1);
        }}
        sortOptions={[
          { value: "nama_kelas", label: "Sort by Nama Kelas" },
          { value: "kode_kelas", label: "Sort by Kode Kelas" },
          { value: "hari", label: "Sort by Hari" },
          { value: "ruang", label: "Sort by Ruang" },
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

      <PaginationControls
        page={page}
        totalPages={totalPages}
        totalCount={totalCount}
        onPrev={handlePrev}
        onNext={handleNext}
      />

      <KelasModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleSubmit}
        initialData={selectedKelas}
        kelasList={allKelasList}
        mahasiswaList={mahasiswaList}
        mataKuliahList={mataKuliahList}
        dosenList={dosenList}
        isSubmitting={isCreating || isUpdating}
      />
    </Card>
  );
};

export default Kelas;