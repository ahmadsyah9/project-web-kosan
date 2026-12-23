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
import { Card } from "../../components/UI";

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

const colors = {
  pink_primary: '#E88BA8',
  pink_soft: '#F8C8D8',
  pink_light: '#FFF1F5',
  pink_accent: '#D96B91',
  text_primary: '#29232A',
  text_secondary: '#77717A',
  border_soft: '#F2DCE5',
};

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
      <main className="min-h-screen p-4 md:p-6 lg:p-8" style={{ backgroundColor: colors.pink_light }}>
        <p className="text-center" style={{ color: colors.text_secondary }}>Memuat...</p>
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
    <main className="min-h-screen p-4 md:p-6 lg:p-8" style={{ backgroundColor: colors.pink_light }}>
      <div className="max-w-7xl mx-auto">
        <header className="mb-8">
          <h1 className="text-3xl md:text-4xl font-semibold" style={{ color: colors.text_primary }}>
            Dashboard Admin
          </h1>
          <p className="text-sm mt-1" style={{ color: colors.text_secondary }}>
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
          <Link to="/admin/kamar">
            <Card variant="elevated" padding="md" className="hover:shadow-lg transition h-full">
              <div className="flex items-center gap-4">
                <div className="p-3 rounded-lg" style={{ backgroundColor: colors.pink_soft }}>
                  <BedDouble size={24} style={{ color: colors.pink_primary }} />
                </div>
                <div>
                  <p className="text-sm" style={{ color: colors.text_secondary }}>Kelola Kamar</p>
                  <p className="text-2xl font-bold" style={{ color: colors.text_primary }}>{totalKamar}</p>
                </div>
              </div>
            </Card>
          </Link>

          <Link to="/admin/penyewa">
            <Card variant="elevated" padding="md" className="hover:shadow-lg transition h-full">
              <div className="flex items-center gap-4">
                <div className="p-3 rounded-lg" style={{ backgroundColor: colors.pink_soft }}>
                  <UsersRound size={24} style={{ color: colors.pink_primary }} />
                </div>
                <div>
                  <p className="text-sm" style={{ color: colors.text_secondary }}>Data Penyewa</p>
                  <p className="text-2xl font-bold" style={{ color: colors.text_primary }}>{totalPenyewa}</p>
                </div>
              </div>
            </Card>
          </Link>

          <Link to="/admin/pembayaran">
            <Card variant="elevated" padding="md" className="hover:shadow-lg transition h-full">
              <div className="flex items-center gap-4">
                <div className="p-3 rounded-lg" style={{ backgroundColor: colors.pink_soft }}>
                  <CircleDollarSign size={24} style={{ color: colors.pink_primary }} />
                </div>
                <div>
                  <p className="text-sm" style={{ color: colors.text_secondary }}>Pembayaran</p>
                  <p className="text-2xl font-bold" style={{ color: colors.text_primary }}>-</p>
                </div>
              </div>
            </Card>
          </Link>

          <Link to="/admin/laporan">
            <Card variant="elevated" padding="md" className="hover:shadow-lg transition h-full">
              <div className="flex items-center gap-4">
                <div className="p-3 rounded-lg" style={{ backgroundColor: colors.pink_soft }}>
                  <ArrowUpRight size={24} style={{ color: colors.pink_primary }} />
                </div>
                <div>
                  <p className="text-sm" style={{ color: colors.text_secondary }}>Laporan</p>
                  <p className="text-2xl font-bold" style={{ color: colors.text_primary }}>-</p>
                </div>
              </div>
            </Card>
          </Link>
        </div>
      </div>
    </main>
  );
}
