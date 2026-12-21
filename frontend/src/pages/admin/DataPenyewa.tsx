import { useState, useEffect } from "react";
import { Plus, Search } from "lucide-react";
import api from "../../lib/api";
import PageHeader from "./components/PageHeader";
import Status from "./components/Status";
import authService from "../../services/authServices";

interface User {
  id: number;
  nama: string;
  email: string;
  noHp: string;
  noKtp: string | null;
  role: string;
}

interface Sewa {
  id: number;
  userId: number;
  kamarId: number;
  status: string;
}

interface Kamar {
  id: number;
  nomor: string;
}

export default function DataPenyewa() {
  const [users, setUsers] = useState<User[]>([]);
  const [sewas, setSewas] = useState<Sewa[]>([]);
  const [kamars, setKamars] = useState<Kamar[]>([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setError("");

        // Check if user is admin
        const currentUser = authService.getUser();
        if (!currentUser || currentUser.role !== "ADMIN") {
          setError("Anda harus login sebagai admin");
          setLoading(false);
          return;
        }

        // Fetch all users
        try {
          const usersRes = await api.get("/user");
          console.log("Users response:", usersRes.data);
          setUsers(Array.isArray(usersRes.data.data) ? usersRes.data.data : []);
        } catch (userErr: any) {
          console.error("Users error:", userErr);
          setError(userErr.response?.data?.message || "Gagal load users");
        }

        // Fetch all sewas
        try {
          const sewasRes = await api.get("/sewa");
          console.log("Sewas response:", sewasRes.data);
          setSewas(Array.isArray(sewasRes.data.data) ? sewasRes.data.data : []);
        } catch (sewaErr: any) {
          console.error("Sewas error:", sewaErr);
        }

        // Fetch all kamars
        try {
          const kamarsRes = await api.get("/kamar");
          console.log("Kamars response:", kamarsRes.data);
          setKamars(Array.isArray(kamarsRes.data.data) ? kamarsRes.data.data : []);
        } catch (kamarErr: any) {
          console.error("Kamars error:", kamarErr);
        }
      } catch (err: any) {
        console.error("Error fetching data:", err);
        setError(err.response?.data?.message || "Gagal memuat data");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const rows = users
    .filter((user) => user.role === "PENYEWA")
    .filter((user) => user.nama.toLowerCase().includes(query.toLowerCase()))
    .map((user) => {
      const userSewa = sewas.find((s) => s.userId === user.id && s.status === "AKTIF");
      const kamar = userSewa ? kamars.find((k) => k.id === userSewa.kamarId) : null;

      return {
        no: String(user.id).padStart(2, "0"),
        name: user.nama,
        phone: user.noHp || "-",
        ktp: user.noKtp || "-",
        room: kamar?.nomor || "-",
        status: userSewa ? "Aktif" : "Belum pesan",
      };
    });

  if (loading) {
    return (
      <main className="min-h-screen bg-gray-50 p-4 md:p-6 lg:p-8">
        <p className="text-center text-gray-600">Memuat...</p>
      </main>
    );
  }

  if (error) {
    return (
      <main className="min-h-screen bg-gray-50 p-4 md:p-6 lg:p-8">
        <div className="max-w-7xl mx-auto">
          <p className="text-center text-red-600 bg-red-50 p-4 rounded-lg">{error}</p>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50 p-4 md:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto">
        <PageHeader
          title="Data penyewa"
          subtitle="Kelola identitas dan kamar yang ditempati."
        >
          <button className="bg-red-700 hover:bg-red-800 text-white px-4 py-2 rounded-lg flex items-center gap-2 text-sm font-medium transition-colors self-start md:self-auto">
            <Plus size={16} /> Tambah penyewa
          </button>
        </PageHeader>

        <div className="mb-5 flex flex-col md:flex-row md:items-center gap-3">
          <div className="relative flex-1">
            <Search
              size={16}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />
            <input
              type="text"
              placeholder="Cari penyewa..."
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-red-700"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
        </div>

        <div className="bg-white rounded-lg shadow overflow-hidden">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                  No
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                  Nama
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                  HP
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                  KTP
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                  Kamar
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                  Status
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {rows.length > 0 ? (
                rows.map((row, index) => (
                  <tr key={index} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {row.no}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {row.name}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                      {row.phone}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                      {row.ktp}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {row.room}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                      <Status status={row.status} />
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="px-6 py-8 text-center text-gray-500">
                    Belum ada penyewa
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </main>
  );
}
