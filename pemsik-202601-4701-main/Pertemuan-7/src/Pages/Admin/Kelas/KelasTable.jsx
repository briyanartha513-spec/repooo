import { useState } from "react";

const KelasTable = ({
  data = [],
  dosenList = [],
  mataKuliahList = [],
  onEdit,
  onDelete,
}) => {
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(5);

  const totalData = data.length;
  const totalPages = Math.max(Math.ceil(totalData / limit), 1);
  const currentPage = Math.min(page, totalPages);
  const startIndex = (currentPage - 1) * limit;
  const paginatedData = data.slice(startIndex, startIndex + limit);

  return (
    <div>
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
            {paginatedData.length === 0 ? (
              <tr>
                <td colSpan={8} className="py-6 text-center text-gray-400">
                  Belum ada data kelas.
                </td>
              </tr>
            ) : (
              paginatedData.map((item, idx) => {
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

      {/* Pagination */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mt-4 text-sm text-gray-600">
        <div className="flex items-center gap-3">
          <span>
            Menampilkan {totalData === 0 ? 0 : startIndex + 1}-
            {Math.min(startIndex + limit, totalData)} dari {totalData} data
          </span>
          <select
            value={limit}
            onChange={(e) => {
              setLimit(Number(e.target.value));
              setPage(1);
            }}
            className="border border-gray-300 rounded px-2 py-1 text-sm"
          >
            <option value={5}>5 / halaman</option>
            <option value={10}>10 / halaman</option>
            <option value={25}>25 / halaman</option>
          </select>
        </div>

        <div className="flex items-center gap-1">
          <button
            onClick={() => setPage((p) => Math.max(p - 1, 1))}
            disabled={currentPage <= 1}
            className="px-3 py-1 border border-gray-300 rounded hover:bg-gray-100 disabled:opacity-50"
          >
            Sebelumnya
          </button>
          {Array.from({ length: totalPages }, (_, i) => i + 1).map((num) => (
            <button
              key={num}
              onClick={() => setPage(num)}
              className={`px-3 py-1 border rounded ${
                num === currentPage
                  ? "bg-blue-600 text-white border-blue-600"
                  : "border-gray-300 hover:bg-gray-100"
              }`}
            >
              {num}
            </button>
          ))}
          <button
            onClick={() => setPage((p) => Math.min(p + 1, totalPages))}
            disabled={currentPage >= totalPages}
            className="px-3 py-1 border border-gray-300 rounded hover:bg-gray-100 disabled:opacity-50"
          >
            Berikutnya
          </button>
        </div>
      </div>
    </div>
  );
};

export default KelasTable;