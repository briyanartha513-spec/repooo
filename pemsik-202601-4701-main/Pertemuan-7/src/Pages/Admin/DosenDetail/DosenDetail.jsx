import { useParams } from "react-router-dom";
import Card from "@/Pages/Admin/Components/Card";
import Heading from "@/Pages/Admin/Components/Heading";
import { useDosenDetail } from "@/Utils/Hooks/useDosen";

const DosenDetail = () => {
  const { id } = useParams();
  const { data: dosen, isLoading } = useDosenDetail(id);

  if (isLoading) return <p>Memuat data...</p>;

  if (!dosen) {
    return <p className="text-red-600">Data dosen tidak ditemukan.</p>;
  }

  return (
    <Card>
      <Heading as="h2" className="mb-4 text-left">Detail Dosen</Heading>
      <table className="table-auto text-sm w-full">
        <tbody>
          <tr>
            <td className="py-2 px-4 font-medium">NIDN</td>
            <td className="py-2 px-4">{dosen.nidn}</td>
          </tr>
          <tr>
            <td className="py-2 px-4 font-medium">Nama</td>
            <td className="py-2 px-4">{dosen.nama}</td>
          </tr>
          <tr>
            <td className="py-2 px-4 font-medium">Email</td>
            <td className="py-2 px-4">{dosen.email}</td>
          </tr>
        </tbody>
      </table>
    </Card>
  );
};

export default DosenDetail;