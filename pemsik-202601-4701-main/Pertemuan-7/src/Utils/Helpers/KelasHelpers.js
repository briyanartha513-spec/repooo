export const DEFAULT_MAX_SKS_DOSEN = 12;
export const DEFAULT_MAX_SKS_MAHASISWA = 24;

const toNumberId = (val) => {
  const num = Number(val);
  return Number.isNaN(num) ? null : num;
};

export const getMataKuliahSks = (mataKuliahList = [], mataKuliahId) => {
  const targetId = toNumberId(mataKuliahId);
  if (targetId === null) return 0;

  const mk = mataKuliahList.find((m) => toNumberId(m.id) === targetId);
  return Number(mk?.sks || 0);
};

// Hitung total SKS yang sedang diajar Dosen (kecuali kelas yang sedang diedit)
export const getDosenUsedSks = (
  kelasList = [],
  mataKuliahList = [],
  dosenId,
  excludeKelasId = null
) => {
  const targetDosenId = toNumberId(dosenId);
  if (targetDosenId === null) return 0;

  const excludeId = excludeKelasId === null ? null : toNumberId(excludeKelasId);

  return kelasList
    .filter((k) => {
      const kelasId = toNumberId(k.id);
      const kelasDosenId = toNumberId(k.dosen_id ?? k.dosenId);
      return kelasDosenId === targetDosenId && kelasId !== excludeId;
    })
    .reduce(
      (sum, k) =>
        sum + getMataKuliahSks(mataKuliahList, k.mata_kuliah_id ?? k.mataKuliahId),
      0
    );
};

// Hitung total SKS yang sudah diambil Mahasiswa (kecuali kelas yang sedang diedit)
export const getMahasiswaUsedSks = (
  kelasList = [],
  mataKuliahList = [],
  mahasiswaId,
  excludeKelasId = null
) => {
  const targetMhsId = toNumberId(mahasiswaId);
  if (targetMhsId === null) return 0;

  const excludeId = excludeKelasId === null ? null : toNumberId(excludeKelasId);

  return kelasList
    .filter((k) => {
      const kelasId = toNumberId(k.id);
      const ids = Array.isArray(k.mahasiswa_ids)
        ? k.mahasiswa_ids.map(toNumberId)
        : [];
      return ids.includes(targetMhsId) && kelasId !== excludeId;
    })
    .reduce(
      (sum, k) =>
        sum + getMataKuliahSks(mataKuliahList, k.mata_kuliah_id ?? k.mataKuliahId),
      0
    );
};

// Cek apakah Mata Kuliah sudah punya Dosen berbeda (aturan 1 MK = 1 Dosen)
export const findConflictDosenForMK = (
  kelasList = [],
  mataKuliahId,
  dosenId,
  excludeKelasId = null
) => {
  const targetMkId = toNumberId(mataKuliahId);
  const targetDosenId = toNumberId(dosenId);
  if (targetMkId === null || targetDosenId === null) return null;

  const excludeId = excludeKelasId === null ? null : toNumberId(excludeKelasId);

  return (
    kelasList.find((k) => {
      const kelasId = toNumberId(k.id);
      const kelasMkId = toNumberId(k.mata_kuliah_id ?? k.mataKuliahId);
      const kelasDosenId = toNumberId(k.dosen_id ?? k.dosenId);
      return (
        kelasMkId === targetMkId &&
        kelasDosenId !== null &&
        kelasDosenId !== targetDosenId &&
        kelasId !== excludeId
      );
    }) || null
  );
};