import {
  ArrowUpRight,
  BedDouble,
  CircleDollarSign,
  Clock3,
  UsersRound,
} from "lucide-react";
import { Link } from "react-router-dom";
import { useState, useEffect } from "react";
import api from "../../lib/api";
import StatCard from "./components/StatCard";

interface Kamar {
  id: number;
  nomor: string;
  status: string;
}

interface User {
  id: number;
  nama: string;
  role: string;
}

interface Sewa {
  id: number;
  userId: number;
  kamarId: number;
  status: string;
}

export default function DashboardAdmin() {
  const [kamars, setKamars] = useState<Kamar[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [sewas, setSewas] = useState<Sewa[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const kamarsRes = await api.get("/kamar");
        setKamars(kamarsRes.data.data || []);

        const usersRes = await api.get("/user");
        setUsers(usersRes.data.data || []);

        const sewasRes = await api.get("/sewa");
        setSewas(sewasRes.data.data || []);
      } catch (err) {
        console.error("Error fetching data:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();

    // Setup polling untuk auto-update data setiap 15 detik tanpa reload
    const interval = setInterval(fetchData, 15000);
    return () => clearInterval(interval);
  }, []);

  if (loading) {
    return (
      <main className="min-h-screen bg-gray-50 p-4 md:p-6 lg:p-8">
        <p className="text-center text-gray-600">Memuat...</p>
      </main>
    );
  }

  const totalKamar = kamars.length;
  const kamarKosong = kamars.filter((k) => k.status === "KOSONG").length;
  const kamarTerisi = kamars.filter((k) => k.status === "TERISI").length;
  const totalPenyewa = users.filter((u) => u.role === "PENYEWA").length;
  const sewasAktif = sewas.filter((s) => s.status === "AKTIF").length;

  const stats = [
    {
      title: "Total Kamar",
      value: totalKamar,
      icon: BedDouble,
      color: "blue",
    },
    {
      title: "Kamar Kosong",
      value: kamarKosong,
      icon: BedDouble,
      color: "green",
    },
    {
      title: "Kamar Terisi",
      value: kamarTerisi,
      icon: BedDouble,
      color: "red",
    },
    {
      title: "Total Penyewa",
      value: totalPenyewa,
      icon: UsersRound,
      color: "purple",
    },
    {
      title: "Sewa Aktif",
      value: sewasAktif,
      icon: Clock3,
      color: "orange",
    },
  ];

  return (
    <main className="min-h-screen bg-gray-50 p-4 md:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto">
        <header className="mb-8">
          <h1 className="text-3xl md:text-4xl font-semibold text-gray-900">
            Dashboard Admin
          </h1>
          <p className="text-sm text-gray-600 mt-1">
            Kelola kamar, penyewa, dan pembayaran kosan.
          </p>
        </header>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
          {stats.map((stat) => (
            <StatCard key={stat.title} {...stat} />
          ))}
        </div>

        {/* Quick Links */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Link
            to="/admin/kamar"
            className="bg-white rounded-lg shadow p-6 hover:shadow-lg transition border-l-4 border-blue-600"
          >
            <div className="flex items-center gap-4">
              <div className="p-3 bg-blue-100 rounded-lg">
                <BedDouble size={24} className="text-blue-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Kelola Kamar</p>
                <p className="text-2xl font-bold text-gray-900">{totalKamar}</p>
              </div>
            </div>
          </Link>

          <Link
            to="/admin/penyewa"
            className="bg-white rounded-lg shadow p-6 hover:shadow-lg transition border-l-4 border-purple-600"
          >
            <div className="flex items-center gap-4">
              <div className="p-3 bg-purple-100 rounded-lg">
                <UsersRound size={24} className="text-purple-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Data Penyewa</p>
                <p className="text-2xl font-bold text-gray-900">{totalPenyewa}</p>
              </div>
            </div>
          </Link>

          <Link
            to="/admin/pembayaran"
            className="bg-white rounded-lg shadow p-6 hover:shadow-lg transition border-l-4 border-green-600"
          >
            <div className="flex items-center gap-4">
              <div className="p-3 bg-green-100 rounded-lg">
                <CircleDollarSign size={24} className="text-green-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Pembayaran</p>
                <p className="text-2xl font-bold text-gray-900">-</p>
              </div>
            </div>
          </Link>

          <Link
            to="/admin/laporan"
            className="bg-white rounded-lg shadow p-6 hover:shadow-lg transition border-l-4 border-orange-600"
          >
            <div className="flex items-center gap-4">
              <div className="p-3 bg-orange-100 rounded-lg">
                <ArrowUpRight size={24} className="text-orange-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Laporan</p>
                <p className="text-2xl font-bold text-gray-900">-</p>
              </div>
            </div>
          </Link>
        </div>
      </div>
    </main>
  );
}
