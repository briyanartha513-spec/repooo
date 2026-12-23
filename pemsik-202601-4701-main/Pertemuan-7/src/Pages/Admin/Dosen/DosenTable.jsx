import Button from "@/Pages/Admin/Components/Button";

const DosenTable = ({
  data = [],
  loading = false,
  error = "",
  onEdit,
  onDelete,
  onDetail,
}) => {
  return (
    <table className="w-full text-sm text-gray-700">
      <thead className="bg-blue-600 text-white">
        <tr>
          <th className="py-2 px-4 text-left">NIDN</th>
          <th className="py-2 px-4 text-left">Nama</th>
          <th className="py-2 px-4 text-left">Email</th>
          <th className="py-2 px-4 text-center">Aksi</th>
        </tr>
      </thead>
      <tbody>
        {loading && (
          <tr>
            <td colSpan={4} className="py-4 px-4 text-center">
              Memuat data...
            </td>
          </tr>
        )}

        {!loading && error && (
          <tr>
            <td colSpan={4} className="py-4 px-4 text-center text-red-600">
              {error}
            </td>
          </tr>
        )}

        {!loading && !error && data.length === 0 && (
          <tr>
            <td colSpan={4} className="py-4 px-4 text-center">
              Belum ada data dosen
            </td>
          </tr>
        )}

        {!loading &&
          !error &&
          data.map((dsn, index) => (
            <tr key={dsn.id} className={index % 2 === 0 ? "bg-white" : "bg-gray-100"}>
              <td className="py-2 px-4">{dsn.nidn}</td>
              <td className="py-2 px-4">{dsn.nama}</td>
              <td className="py-2 px-4">{dsn.email}</td>
              <td className="py-2 px-4 text-center space-x-2">
                <Button onClick={() => onDetail(dsn.id)}>Detail</Button>
                {onEdit && (
                  <Button size="sm" variant="warning" onClick={() => onEdit(dsn)}>
                    Edit
                  </Button>
                )}
                {onDelete && (
                  <Button size="sm" variant="danger" onClick={() => onDelete(dsn.id)}>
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

export default DosenTable;