import { useParams } from "react-router-dom";
import Card from "@/Pages/Admin/Components/Card";
import Heading from "@/Pages/Admin/Components/Heading";
import { useMataKuliahDetail } from "@/Utils/Hooks/useMataKuliah";
import { useDosenDetail } from "@/Utils/Hooks/useDosen";

const MataKuliahDetail = () => {
  const { id } = useParams();
  const { data: mk, isLoading } = useMataKuliahDetail(id);
  const { data: dosen } = useDosenDetail(mk?.dosenId);

  if (isLoading) return <p>Memuat data...</p>;

  if (!mk) {
    return <p className="text-red-600">Data mata kuliah tidak ditemukan.</p>;
  }

  return (
    <Card>
      <Heading as="h2" className="mb-4 text-left">Detail Mata Kuliah</Heading>
      <table className="table-auto text-sm w-full">
        <tbody>
          <tr>
            <td className="py-2 px-4 font-medium">Kode</td>
            <td className="py-2 px-4">{mk.kode}</td>
          </tr>
          <tr>
            <td className="py-2 px-4 font-medium">Nama</td>
            <td className="py-2 px-4">{mk.nama}</td>
          </tr>
          <tr>
            <td className="py-2 px-4 font-medium">SKS</td>
            <td className="py-2 px-4">{mk.sks}</td>
          </tr>
          <tr>
            <td className="py-2 px-4 font-medium">Semester</td>
            <td className="py-2 px-4">{mk.semester}</td>
          </tr>
          <tr>
            <td className="py-2 px-4 font-medium">Dosen Pengampu</td>
            <td className="py-2 px-4">{dosen?.nama || "-"}</td>
          </tr>
        </tbody>
      </table>
    </Card>
  );
};

export default MataKuliahDetail;