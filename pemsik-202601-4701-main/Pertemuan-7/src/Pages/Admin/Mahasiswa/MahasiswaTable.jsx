import {
  DEFAULT_MAX_SKS_MAHASISWA,
  getMahasiswaUsedSks,
} from "@/Utils/Helpers/KelasHelpers";

const MahasiswaTable = ({
  data = [],
  kelasList = [],
  mataKuliahList = [],
  onDetail,
  onEdit,
  onDelete,
}) => {
  return (
    <div className="overflow-x-auto rounded-lg border border-gray-200">
      <table className="w-full text-sm text-left">
        <thead className="bg-blue-700 text-white">
          <tr>
            <th className="py-3 px-4 font-semibold">NIM</th>
            <th className="py-3 px-4 font-semibold">Nama</th>
            <th className="py-3 px-4 font-semibold text-center">SKS Diambil</th>
            <th className="py-3 px-4 font-semibold text-center">Aksi</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-200">
          {data.length === 0 ? (
            <tr>
              <td colSpan={4} className="py-6 text-center text-gray-400">
                Belum ada data mahasiswa.
              </td>
            </tr>
          ) : (
            data.map((mhs, idx) => {
              const sksDiambil = getMahasiswaUsedSks(
                kelasList,
                mataKuliahList,
                mhs.id
              );
              const maxSks = Number(mhs.max_sks || DEFAULT_MAX_SKS_MAHASISWA);
              const isFull = sksDiambil >= maxSks;

              return (
                <tr
                  key={mhs.id}
                  className={idx % 2 === 1 ? "bg-gray-50" : "bg-white"}
                >
                  <td className="py-3 px-4 font-medium text-gray-800">
                    {mhs.nim}
                  </td>
                  <td className="py-3 px-4 text-gray-700">{mhs.nama}</td>
                  <td className="py-3 px-4 text-center">
                    <span
                      className={`inline-block px-3 py-1 text-xs font-medium rounded-full ${
                        isFull
                          ? "bg-red-100 text-red-700"
                          : "bg-blue-100 text-blue-700"
                      }`}
                    >
                      {sksDiambil} / {maxSks} SKS
                    </span>
                  </td>
                  <td className="py-3 px-4 text-center">
                    <div className="flex justify-center gap-2">
                      {onDetail && (
                        <button
                          type="button"
                          onClick={() => onDetail(mhs.nim)}
                          className="px-3 py-1 text-xs font-medium bg-blue-600 hover:bg-blue-700 text-white rounded"
                        >
                          Detail
                        </button>
                      )}
                      {onEdit && (
                        <button
                          type="button"
                          onClick={() => onEdit(mhs)}
                          className="px-3 py-1 text-xs font-medium bg-amber-500 hover:bg-amber-600 text-white rounded"
                        >
                          Edit
                        </button>
                      )}
                      {onDelete && (
                        <button
                          type="button"
                          onClick={() => onDelete(mhs.id)}
                          className="px-3 py-1 text-xs font-medium bg-red-600 hover:bg-red-700 text-white rounded"
                        >
                          Hapus
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })
          )}
        </tbody>
      </table>
    </div>
  );
};

export default MahasiswaTable;