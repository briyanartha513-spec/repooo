import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import Card from "@/Pages/Admin/Components/Card";
import Heading from "@/Pages/Admin/Components/Heading";
import { getMataKuliahById } from "@/api/mataKuliahService";
import { getDosenById } from "@/api/dosenService";

const MataKuliahDetail = () => {
  const { id } = useParams();
  const [mk, setMk] = useState(null);
  const [namaDosen, setNamaDosen] = useState("-");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDetail = async () => {
      try {
        const res = await getMataKuliahById(id);
        setMk(res.data);
        try {
          const resDosen = await getDosenById(res.data.dosenId);
          setNamaDosen(resDosen.data.nama);
        } catch {
          setNamaDosen("-");
        }
      } catch {
        setMk(null);
      } finally {
        setLoading(false);
      }
    };
    fetchDetail();
  }, [id]);

  if (loading) return <p>Memuat data...</p>;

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
            <td className="py-2 px-4">{namaDosen}</td>
          </tr>
        </tbody>
      </table>
    </Card>
  );
};

export default MataKuliahDetail;