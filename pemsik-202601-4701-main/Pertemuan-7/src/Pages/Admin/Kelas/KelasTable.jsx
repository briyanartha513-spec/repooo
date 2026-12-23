import { useState } from "react";

const KelasTable = ({
  data = [],
  dosenList = [],
  mataKuliahList = [],
  onEdit,
  onDelete,
}) => {
  return (
    <div className="overflow-x-auto rounded-lg border border-gray-200">
      <table className="w-full text-sm text-left">
        <thead className="bg-blue-700 text-white">
          <tr>
            <th className="py-3 px-4 font-semibold">Kode</th>
            <th className="py-3 px-4 font-semibold">Nama Kelas</th>
            <th className="py-3 px-4 font-semibold">Mata Kuliah</th>
            <th className="py-3 px-4 font-semibold">Dosen</th>
            <th className="py-3 px-4 font-semibold">Hari</th>
            <th className="py-3 px-4 font-semibold">Ruang</th>
            <th className="py-3 px-4 font-semibold text-center">Mahasiswa</th>
            {(onEdit || onDelete) && (
              <th className="py-3 px-4 font-semibold text-center">Aksi</th>
            )}
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-200">
          {data.length === 0 ? (
            <tr>
              <td colSpan={8} className="py-6 text-center text-gray-400">
                Belum ada data kelas.
              </td>
            </tr>
          ) : (
            data.map((item, idx) => {
              const mk = mataKuliahList.find(
                (m) => Number(m.id) === Number(item.mata_kuliah_id)
              );
              const dosen = dosenList.find(
                (d) => Number(d.id) === Number(item.dosen_id)
              );
              const jumlahMhs = (item.mahasiswa_ids || []).length;

              return (
                <tr
                  key={item.id}
                  className={idx % 2 === 1 ? "bg-gray-50" : "bg-white"}
                >
                  <td className="py-3 px-4 font-medium text-gray-800">
                    {item.kode_kelas}
                  </td>
                  <td className="py-3 px-4 text-gray-700">{item.nama_kelas}</td>
                  <td className="py-3 px-4 text-gray-700">
                    {mk ? `${mk.nama} (${mk.sks} SKS)` : "-"}
                  </td>
                  <td className="py-3 px-4 text-gray-700">
                    {dosen?.nama || "-"}
                  </td>
                  <td className="py-3 px-4 text-gray-700">
                    {item.hari || "Senin"}
                  </td>
                  <td className="py-3 px-4 text-gray-700">{item.ruang}</td>
                  <td className="py-3 px-4 text-center">
                    <span className="inline-block px-3 py-1 text-xs font-medium rounded-full bg-blue-100 text-blue-700">
                      {jumlahMhs} orang
                    </span>
                  </td>
                  {(onEdit || onDelete) && (
                    <td className="py-3 px-4 text-center">
                      <div className="flex justify-center gap-2">
                        {onEdit && (
                          <button
                            onClick={() => onEdit(item)}
                            className="px-3 py-1 text-xs font-medium bg-amber-500 hover:bg-amber-600 text-white rounded"
                          >
                            Edit
                          </button>
                        )}
                        {onDelete && (
                          <button
                            onClick={() => onDelete(item.id)}
                            className="px-3 py-1 text-xs font-medium bg-red-600 hover:bg-red-700 text-white rounded"
                          >
                            Hapus
                          </button>
                        )}
                      </div>
                    </td>
                  )}
                </tr>
              );
            })
          )}
        </tbody>
      </table>
    </div>
  );
};

export default KelasTable;