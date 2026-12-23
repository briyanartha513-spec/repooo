import { useEffect, useMemo, useState } from "react";
import { toastError } from "@/Utils/Helpers/ToastHelpers";
import {
  DEFAULT_MAX_SKS_DOSEN,
  DEFAULT_MAX_SKS_MAHASISWA,
  getMataKuliahSks,
  getDosenUsedSks,
  getMahasiswaUsedSks,
  findConflictDosenForMK,
} from "@/Utils/Helpers/KelasHelpers";

const emptyForm = {
  kode_kelas: "",
  nama_kelas: "",
  mata_kuliah_id: "",
  dosen_id: "",
  hari: "Senin",
  ruang: "",
  mahasiswa_ids: [],
};

const HARI_OPTIONS = ["Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];

const KelasModal = ({
  isOpen,
  onClose,
  onSubmit,
  initialData = null,
  kelasList = [],
  mataKuliahList = [],
  dosenList = [],
  mahasiswaList = [],
  isSubmitting = false,
}) => {
  const [form, setForm] = useState(emptyForm);

  useEffect(() => {
    if (!isOpen) return;

    if (initialData) {
      setForm({
        kode_kelas: initialData.kode_kelas || "",
        nama_kelas: initialData.nama_kelas || "",
        mata_kuliah_id: String(initialData.mata_kuliah_id ?? ""),
        dosen_id: String(initialData.dosen_id ?? ""),
        hari: initialData.hari || "Senin",
        ruang: initialData.ruang || "",
        mahasiswa_ids: Array.isArray(initialData.mahasiswa_ids)
          ? initialData.mahasiswa_ids.map(Number)
          : [],
      });
    } else {
      setForm(emptyForm);
    }
  }, [isOpen, initialData]);

  const excludeKelasId = initialData?.id ?? null;

  // Cek apakah Mata Kuliah yang dipilih sudah diampu oleh dosen tertentu
  const lockedDosenKelas = useMemo(() => {
    if (!form.mata_kuliah_id) return null;
    return kelasList.find(
      (k) =>
        Number(k.mata_kuliah_id) === Number(form.mata_kuliah_id) &&
        Number(k.id) !== Number(excludeKelasId)
    );
  }, [kelasList, form.mata_kuliah_id, excludeKelasId]);

  const selectedSks = useMemo(
    () => getMataKuliahSks(mataKuliahList, form.mata_kuliah_id),
    [mataKuliahList, form.mata_kuliah_id]
  );

  if (!isOpen) return null;

  const handleMataKuliahChange = (e) => {
    const mkId = e.target.value;
    const existing = kelasList.find(
      (k) =>
        Number(k.mata_kuliah_id) === Number(mkId) &&
        Number(k.id) !== Number(excludeKelasId)
    );

    setForm((prev) => ({
      ...prev,
      mata_kuliah_id: mkId,
      dosen_id: existing ? String(existing.dosen_id) : prev.dosen_id,
    }));
  };

  const handleToggleMahasiswa = (mhsId) => {
    const numId = Number(mhsId);
    setForm((prev) => {
      const exists = prev.mahasiswa_ids.includes(numId);
      return {
        ...prev,
        mahasiswa_ids: exists
          ? prev.mahasiswa_ids.filter((id) => id !== numId)
          : [...prev.mahasiswa_ids, numId],
      };
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (
      !form.kode_kelas.trim() ||
      !form.nama_kelas.trim() ||
      !form.mata_kuliah_id ||
      !form.dosen_id ||
      !form.ruang.trim()
    ) {
      toastError("Kode, Nama Kelas, Mata Kuliah, Dosen, dan Ruang wajib diisi!");
      return;
    }

    // 1. Aturan 1 Mata Kuliah hanya boleh 1 Dosen
    const conflict = findConflictDosenForMK(
      kelasList,
      form.mata_kuliah_id,
      form.dosen_id,
      excludeKelasId
    );
    if (conflict) {
      toastError(
        "Mata kuliah ini sudah diampu oleh dosen lain (1 Mata Kuliah = 1 Dosen)!"
      );
      return;
    }

    // 2. Cek batas maksimal SKS Dosen
    const dosen = dosenList.find((d) => Number(d.id) === Number(form.dosen_id));
    const maxSksDosen = Number(dosen?.max_sks || DEFAULT_MAX_SKS_DOSEN);
    const usedSksDosen = getDosenUsedSks(
      kelasList,
      mataKuliahList,
      form.dosen_id,
      excludeKelasId
    );
    if (usedSksDosen + selectedSks > maxSksDosen) {
      toastError(
        `SKS Dosen melebihi batas (${usedSksDosen + selectedSks} / ${maxSksDosen} SKS)!`
      );
      return;
    }

    // 3. Cek batas maksimal SKS Mahasiswa
    for (const mhsId of form.mahasiswa_ids) {
      const mhs = mahasiswaList.find((m) => Number(m.id) === Number(mhsId));
      const maxSksMhs = Number(mhs?.max_sks || DEFAULT_MAX_SKS_MAHASISWA);
      const usedSksMhs = getMahasiswaUsedSks(
        kelasList,
        mataKuliahList,
        mhsId,
        excludeKelasId
      );
      if (usedSksMhs + selectedSks > maxSksMhs) {
        toastError(
          `Mahasiswa ${mhs?.nama || mhsId} melebihi batas SKS (${
            usedSksMhs + selectedSks
          } / ${maxSksMhs} SKS)!`
        );
        return;
      }
    }

    onSubmit({
      ...form,
      kode_kelas: form.kode_kelas.trim(),
      nama_kelas: form.nama_kelas.trim(),
      ruang: form.ruang.trim(),
      mata_kuliah_id: Number(form.mata_kuliah_id),
      dosen_id: Number(form.dosen_id),
      mahasiswa_ids: form.mahasiswa_ids.map(Number),
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-lg rounded-lg bg-white p-6 shadow-xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-bold text-gray-800">
            {initialData ? "Edit Kelas" : "Tambah Kelas"}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 text-xl leading-none"
          >
            &times;
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Kode Kelas
              </label>
              <input
                type="text"
                value={form.kode_kelas}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, kode_kelas: e.target.value }))
                }
                placeholder="Contoh: A11.4401"
                className="w-full rounded border border-gray-300 px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Nama Kelas
              </label>
              <input
                type="text"
                value={form.nama_kelas}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, nama_kelas: e.target.value }))
                }
                placeholder="Contoh: Pemrograman Web - A"
                className="w-full rounded border border-gray-300 px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Mata Kuliah
            </label>
            <select
              value={form.mata_kuliah_id}
              onChange={handleMataKuliahChange}
              className="w-full rounded border border-gray-300 px-3 py-2 text-sm"
            >
              <option value="">-- Pilih Mata Kuliah --</option>
              {mataKuliahList.map((mk) => (
                <option key={mk.id} value={mk.id}>
                  {mk.kode ? `${mk.kode} - ` : ""}
                  {mk.nama} ({mk.sks} SKS)
                </option>
              ))}
            </select>
            {lockedDosenKelas && (
              <p className="text-xs text-amber-600 mt-1">
                Mata kuliah ini sudah diampu oleh dosen pada kelas{" "}
                <span className="font-semibold">
                  {lockedDosenKelas.nama_kelas || lockedDosenKelas.kode_kelas}
                </span>
                .
              </p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Dosen Pengampu
            </label>
            <select
              value={form.dosen_id}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, dosen_id: e.target.value }))
              }
              className="w-full rounded border border-gray-300 px-3 py-2 text-sm"
            >
              <option value="">-- Pilih Dosen --</option>
              {dosenList.map((d) => {
                const maxSks = Number(d.max_sks || DEFAULT_MAX_SKS_DOSEN);
                const usedSks = getDosenUsedSks(
                  kelasList,
                  mataKuliahList,
                  d.id,
                  excludeKelasId
                );
                const isConflict =
                  lockedDosenKelas &&
                  Number(lockedDosenKelas.dosen_id) !== Number(d.id);

                return (
                  <option key={d.id} value={d.id} disabled={isConflict}>
                    {d.nama} ({usedSks}/{maxSks} SKS)
                    {isConflict ? " - Terkunci MK lain" : ""}
                  </option>
                );
              })}
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Hari
              </label>
              <select
                value={form.hari}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, hari: e.target.value }))
                }
                className="w-full rounded border border-gray-300 px-3 py-2 text-sm"
              >
                {HARI_OPTIONS.map((hari) => (
                  <option key={hari} value={hari}>
                    {hari}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Ruang
              </label>
              <input
                type="text"
                value={form.ruang}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, ruang: e.target.value }))
                }
                placeholder="Contoh: H.4.1"
                className="w-full rounded border border-gray-300 px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-sm font-medium text-gray-700">
                Mahasiswa ({form.mahasiswa_ids.length} dipilih)
              </label>
              <span className="text-xs text-gray-500">
                Beban MK: {selectedSks} SKS
              </span>
            </div>

            <div className="max-h-48 overflow-y-auto rounded border border-gray-200 divide-y divide-gray-100">
              {mahasiswaList.length === 0 ? (
                <p className="p-3 text-xs text-gray-400">
                  Belum ada data mahasiswa.
                </p>
              ) : (
                mahasiswaList.map((mhs) => {
                  const numId = Number(mhs.id);
                  const checked = form.mahasiswa_ids.includes(numId);
                  const maxSks = Number(
                    mhs.max_sks || DEFAULT_MAX_SKS_MAHASISWA
                  );
                  const usedSks = getMahasiswaUsedSks(
                    kelasList,
                    mataKuliahList,
                    numId,
                    excludeKelasId
                  );
                  const projectedSks = usedSks + selectedSks;
                  const exceedsLimit = !checked && projectedSks > maxSks;

                  return (
                    <label
                      key={mhs.id}
                      className={`flex items-center justify-between px-3 py-2 text-sm ${
                        exceedsLimit
                          ? "bg-gray-50 opacity-60 cursor-not-allowed"
                          : "hover:bg-blue-50/50 cursor-pointer"
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          checked={checked}
                          disabled={exceedsLimit}
                          onChange={() => handleToggleMahasiswa(numId)}
                          className="rounded border-gray-300"
                        />
                        <div>
                          <p className="font-medium text-gray-800">{mhs.nama}</p>
                          <p className="text-xs text-gray-500">{mhs.nim}</p>
                        </div>
                      </div>
                      <span
                        className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                          exceedsLimit
                            ? "bg-red-100 text-red-700"
                            : "bg-blue-100 text-blue-700"
                        }`}
                      >
                        {usedSks} / {maxSks} SKS
                      </span>
                    </label>
                  );
                })
              )}
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded border border-gray-300 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="rounded bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
            >
              {isSubmitting ? "Menyimpan..." : "Simpan"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default KelasModal;