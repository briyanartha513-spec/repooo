import Button from "@/Pages/Admin/Components/Button";

const MataKuliahTable = ({
  data = [],
  dosenList = [],
  loading = false,
  error = "",
  onEdit,
  onDelete,
  onDetail,
}) => {
  const getNamaDosen = (dosenId) =>
    dosenList.find((d) => d.id === dosenId)?.nama || "-";

  return (
    <table className="w-full text-sm text-gray-700">
      <thead className="bg-blue-600 text-white">
        <tr>
          <th className="py-2 px-4 text-left">Kode</th>
          <th className="py-2 px-4 text-left">Nama</th>
          <th className="py-2 px-4 text-center">SKS</th>
          <th className="py-2 px-4 text-center">Semester</th>
          <th className="py-2 px-4 text-left">Dosen Pengampu</th>
          <th className="py-2 px-4 text-center">Aksi</th>
        </tr>
      </thead>
      <tbody>
        {loading && (
          <tr>
            <td colSpan={6} className="py-4 px-4 text-center">
              Memuat data...
            </td>
          </tr>
        )}

        {!loading && error && (
          <tr>
            <td colSpan={6} className="py-4 px-4 text-center text-red-600">
              {error}
            </td>
          </tr>
        )}

        {!loading && !error && data.length === 0 && (
          <tr>
            <td colSpan={6} className="py-4 px-4 text-center">
              Belum ada data mata kuliah
            </td>
          </tr>
        )}

        {!loading &&
          !error &&
          data.map((mk, index) => (
            <tr key={mk.id} className={index % 2 === 0 ? "bg-white" : "bg-gray-100"}>
              <td className="py-2 px-4">{mk.kode}</td>
              <td className="py-2 px-4">{mk.nama}</td>
              <td className="py-2 px-4 text-center">{mk.sks}</td>
              <td className="py-2 px-4 text-center">{mk.semester}</td>
              <td className="py-2 px-4">{getNamaDosen(mk.dosenId)}</td>
              <td className="py-2 px-4 text-center space-x-2">
                <Button onClick={() => onDetail(mk.id)}>Detail</Button>
                {onEdit && (
                  <Button size="sm" variant="warning" onClick={() => onEdit(mk)}>
                    Edit
                  </Button>
                )}
                {onDelete && (
                  <Button size="sm" variant="danger" onClick={() => onDelete(mk.id)}>
                    Hapus
                  </Button>
                )}
              </td>
            </tr>
          ))}
      </tbody>
    </table>
  );
};

export default MataKuliahTable;