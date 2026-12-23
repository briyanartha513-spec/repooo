import {
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts";
import Card from "@/Pages/Admin/Components/Card";
import Heading from "@/Pages/Admin/Components/Heading";
import { useMahasiswa } from "@/Utils/Hooks/useMahasiswa";
import { useDosen } from "@/Utils/Hooks/useDosen";
import { useMataKuliah } from "@/Utils/Hooks/useMataKuliah";
import { useKelas } from "@/Utils/Hooks/useKelas";
import { useUsers } from "@/Utils/Hooks/useUsers";

const COLORS = ["#1d4ed8", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6", "#06b6d4"];

const getRows = (queryRes) => {
  const payload = queryRes?.data;
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.data)) return payload.data;
  return [];
};

const getTotal = (queryRes) => {
  const payload = queryRes?.data;
  if (typeof payload?.total === "number") return payload.total;
  return getRows(queryRes).length;
};

const Dashboard = () => {
  const mhsQuery = useMahasiswa({ _page: 1, _limit: 1000 });
  const dosenQuery = useDosen({ _page: 1, _limit: 1000 });
  const mkQuery = useMataKuliah({ _page: 1, _limit: 1000 });
  const kelasQuery = useKelas({ _page: 1, _limit: 1000 });
  const usersQuery = useUsers({ _page: 1, _limit: 1000 });

  const isLoading =
    mhsQuery.isLoading ||
    dosenQuery.isLoading ||
    mkQuery.isLoading ||
    kelasQuery.isLoading ||
    usersQuery.isLoading;

  const mahasiswaRows = getRows(mhsQuery);
  const dosenRows = getRows(dosenQuery);
  const mkRows = getRows(mkQuery);
  const kelasRows = getRows(kelasQuery);
  const usersRows = getRows(usersQuery);

  const summaryData = [
    { name: "Mahasiswa", total: getTotal(mhsQuery) },
    { name: "Dosen", total: getTotal(dosenQuery) },
    { name: "Mata Kuliah", total: getTotal(mkQuery) },
    { name: "Kelas", total: getTotal(kelasQuery) },
    { name: "Users", total: getTotal(usersQuery) },
  ];

  const roleMap = usersRows.reduce((acc, usr) => {
    const role = usr.role || "Lainnya";
    acc[role] = (acc[role] || 0) + 1;
    return acc;
  }, {});
  const roleData = Object.entries(roleMap).map(([name, value]) => ({
    name: name.charAt(0).toUpperCase() + name.slice(1),
    value,
  }));

  const kelasMahasiswaData = kelasRows.map((k) => ({
    name: k.nama_kelas || k.kode_kelas,
    mahasiswa: (k.mahasiswa_ids || []).length,
  }));

  const semesterMap = mkRows.reduce((acc, mk) => {
    const sem = `Sem ${mk.semester || "-"}`;
    acc[sem] = (acc[sem] || 0) + Number(mk.sks || 0);
    return acc;
  }, {});
  const sksSemesterData = Object.entries(semesterMap)
    .map(([semester, totalSks]) => ({ semester, totalSks }))
    .sort((a, b) => a.semester.localeCompare(b.semester));

  if (isLoading) {
    return (
      <Card>
        <p className="text-sm text-gray-500 py-10 text-center">
          Memuat data dashboard...
        </p>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <Heading as="h2" className="text-left mb-0">
        Dashboard Akademik
      </Heading>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        {summaryData.map((item) => (
          <Card key={item.name} className="text-center py-4">
            <p className="text-xs text-gray-500 font-medium">{item.name}</p>
            <p className="text-2xl font-bold text-blue-700 mt-1">{item.total}</p>
          </Card>
        ))}
      </div>

      {/* 4 Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <Heading as="h3" className="text-left text-base mb-4">
            Ringkasan Total Data Akademik
          </Heading>
          <div className="w-full h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={summaryData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Legend />
                <Bar dataKey="total" name="Jumlah Data" fill="#1d4ed8" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card>
          <Heading as="h3" className="text-left text-base mb-4">
            Distribusi Role Pengguna
          </Heading>
          <div className="w-full h-72">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={roleData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={95}
                  label
                >
                  {roleData.map((_, idx) => (
                    <Cell key={`cell-${idx}`} fill={COLORS[idx % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card>
          <Heading as="h3" className="text-left text-base mb-4">
            Jumlah Mahasiswa per Kelas
          </Heading>
          <div className="w-full h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={kelasMahasiswaData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Legend />
                <Bar dataKey="mahasiswa" name="Mahasiswa" fill="#10b981" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card>
          <Heading as="h3" className="text-left text-base mb-4">
            Total SKS per Semester
          </Heading>
          <div className="w-full h-72">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={sksSemesterData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="semester" />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="totalSks"
                  name="Total SKS"
                  stroke="#f59e0b"
                  strokeWidth={3}
                  dot={{ r: 5 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default Dashboard;