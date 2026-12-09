import { useEffect, useState } from "react";

const HARI_OPTIONS = ["Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];

const KelasModal = ({
  isOpen,
  onClose,
  onSubmit,
  selectedData,
  kelasList = [],
  mahasiswaList = [],
  mataKuliahList = [],
  dosenList = [],
}) => {
  const [form, setForm] = useState({
    kode_kelas: "",
    nama_kelas: "",
    mata_kuliah_id: "",
    dosen_id: "",
    hari: "Senin",
    ruang: "",
    kapasitas: 40,
    mahasiswa_ids: [],
  });
  const [searchMhs, setSearchMhs] = useState("");

  useEffect(() => {
    if (selectedData) {
      setForm({
        kode_kelas: selectedData.kode_kelas || "",
        nama_kelas: selectedData.nama_kelas || "",
        mata_kuliah_id: selectedData.mata_kuliah_id || "",
        dosen_id: selectedData.dosen_id || "",
        hari: selectedData.hari || "Senin",
        ruang: selectedData.ruang || "",
        kapasitas: selectedData.kapasitas || 40,
        mahasiswa_ids: (selectedData.mahasiswa_ids || []).map(Number),
      });
    } else {
      setForm({
        kode_kelas: "",
        nama_kelas: "",
        mata_kuliah_id: "",
        dosen_id: "",
        hari: "Senin",
        ruang: "",
        kapasitas: 40,
        mahasiswa_ids: [],
      });
    }
    setSearchMhs("");
  }, [selectedData, isOpen]);

  if (!isOpen) return null;

  const selectedMk = mataKuliahList.find(
    (m) => Number(m.id) === Number(form.mata_kuliah_id)
  );
  const currentMkSks = Number(selectedMk?.sks || 0);

  const getUsedSksOtherClasses = (mhsId) => {
    return kelasList
      .filter((k) => Number(k.id) !== Number(selectedData?.id))
      .filter((k) =>
        (k.mahasiswa_ids || []).some((id) => Number(id) === Number(mhsId))
      )
      .reduce((total, k) => {
        const mk = mataKuliahList.find(
          (m) => Number(m.id) === Number(k.mata_kuliah_id)
        );
        return total + Number(mk?.sks || 0);
      }, 0);
  };

  const handleToggleMahasiswa = (mhsId) => {
    const idNum = Number(mhsId);
    setForm((prev) => {
      const exists = prev.mahasiswa_ids.includes(idNum);
      return {
        ...prev,
        mahasiswa_ids: exists
          ? prev.mahasiswa_ids.filter((id) => id !== idNum)
          : [...prev.mahasiswa_ids, idNum],
      };
    });
  };

  const filteredMahasiswa = mahasiswaList.filter((m) => {
    const q = searchMhs.toLowerCase();
    return (
      m.nim?.toLowerCase().includes(q) || m.nama?.toLowerCase().includes(q)
    );
  });

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(form);
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between px-6 py-4 border-b">
          <h2 className="text-lg font-bold text-gray-800">
            {selectedData ? "Edit Kelas" : "Tambah Kelas"}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 text-xl leading-none"
          >
            ×
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                Kode Kelas
              </label>
              <input
                name="kode_kelas"
                value={form.kode_kelas}
                onChange={handleChange}
                placeholder="TI-104"
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                Nama Kelas
              </label>
              <input
                name="nama_kelas"
                value={form.nama_kelas}
                onChange={handleChange}
                placeholder="Kelas A"
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                Mata Kuliah
              </label>
              <select
                name="mata_kuliah_id"
                value={form.mata_kuliah_id}
                onChange={handleChange}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
                required
              >
                <option value="">-- Pilih Matkul --</option>
                {mataKuliahList.map((mk) => (
                  <option key={mk.id} value={mk.id}>
                    {mk.nama} ({mk.sks} SKS)
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                Dosen
              </label>
              <select
                name="dosen_id"
                value={form.dosen_id}
                onChange={handleChange}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
                required
              >
                <option value="">-- Pilih Dosen --</option>
                {dosenList.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.nama}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                Hari
              </label>
              <select
                name="hari"
                value={form.hari}
                onChange={handleChange}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
              >
                {HARI_OPTIONS.map((h) => (
                  <option key={h} value={h}>
                    {h}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                Ruang
              </label>
              <input
                name="ruang"
                value={form.ruang}
                onChange={handleChange}
                placeholder="H.4.1"
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
                required
              />
            </div>
          </div>

          {/* Checklist Mahasiswa */}
          <div>
            <div className="flex justify-between items-center mb-1">
              <label className="text-xs font-semibold text-gray-700">
                Mahasiswa
              </label>
              <span className="text-xs text-gray-500">
                {form.mahasiswa_ids.length} dipilih
              </span>
            </div>

            <input
              type="text"
              value={searchMhs}
              onChange={(e) => setSearchMhs(e.target.value)}
              placeholder="Cari NIM atau nama..."
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm mb-2"
            />

            <div className="border border-gray-200 rounded-lg max-h-52 overflow-y-auto divide-y divide-gray-100">
              {filteredMahasiswa.map((m) => {
                const isChecked = form.mahasiswa_ids.includes(Number(m.id));
                const usedOther = getUsedSksOtherClasses(m.id);
                const displayedSks = usedOther + (isChecked ? currentMkSks : 0);
                const maxSks = Number(m.max_sks || 24);
                const isSksFull =
                  !isChecked && usedOther + currentMkSks > maxSks;

                return (
                  <label
                    key={m.id}
                    className={`flex items-center justify-between px-3 py-2.5 text-sm ${
                      isSksFull
                        ? "bg-gray-50 text-gray-400 cursor-not-allowed"
                        : "hover:bg-blue-50 cursor-pointer"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <input
                        type="checkbox"
                        checked={isChecked}
                        disabled={isSksFull}
                        onChange={() => handleToggleMahasiswa(m.id)}
                        className="rounded border-gray-300"
                      />
                      <div>
                        <p className="font-medium leading-tight">{m.nama}</p>
                        <p className="text-xs text-gray-400">{m.nim}</p>
                      </div>
                    </div>

                    <div className="text-right">
                      <p className="text-xs font-medium">
                        {displayedSks} / {maxSks} SKS
                      </p>
                      {isSksFull && (
                        <p className="text-[11px] text-red-500 font-medium">
                          SKS penuh
                        </p>
                      )}
                    </div>
                  </label>
                );
              })}
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm bg-blue-600/10 text-blue-700 hover:bg-blue-600/20 rounded-lg font-medium"
            >
              Batal
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-sm bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium"
            >
              Simpan
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default KelasModal;