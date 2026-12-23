import { ArrowUpRight, BedDouble, CircleDollarSign, Clock3, UsersRound } from "lucide-react";
import { Link } from "react-router-dom";
import { useState, useEffect } from "react";
import api from "../../lib/api";
import StatCard from "./components/StatCard";

interface Kamar  { id: number; nomor: string; status: string; }
interface User   { id: number; nama: string; role: string; }
interface Sewa   { id: number; userId: number; kamarId: number; status: string; }

const T = {
  ink:       "#111111",
  paper:     "#FFFFFF",
  blush:     "#FFF6F9",
  blushDeep: "#FBEDF3",
  roseLine:  "#EFDAE6",
  pinkVivid: "#E8215A",
  textSub:   "#6E6672",
  fontUi:    '"Manrope", system-ui, sans-serif',
  fontDisp:  '"Playfair Display", Georgia, serif',
};

const css = `
  .dash-ql        { background:#fff; border:1px solid #EFDAE6; border-radius:18px; padding:20px; display:flex; align-items:center; gap:16px; text-decoration:none; transition:box-shadow 160ms; }
  .dash-ql:hover  { box-shadow:0 6px 24px rgba(0,0,0,.09); }
`;

export default function DashboardAdmin() {
  const [kamars,  setKamars]  = useState<Kamar[]>([]);
  const [users,   setUsers]   = useState<User[]>([]);
  const [sewas,   setSewas]   = useState<Sewa[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [kamarsRes, usersRes, sewasRes] = await Promise.all([
          api.get("/kamar"), api.get("/user"), api.get("/sewa"),
        ]);
        setKamars(kamarsRes.data.data || []);
        setUsers(usersRes.data.data  || []);
        setSewas(sewasRes.data.data  || []);
      } catch (err) {
        console.error("Error fetching data:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
    const iv = setInterval(fetchData, 15000);
    return () => clearInterval(iv);
  }, []);

  if (loading) {
    return (
      <main style={{ minHeight: "100vh", padding: "32px 24px", backgroundColor: T.blush, fontFamily: T.fontUi }}>
        <p style={{ textAlign: "center", fontSize: "0.88rem", color: T.textSub }}>Memuat data…</p>
      </main>
    );
  }

  const totalKamar   = kamars.length;
  const kamarKosong  = kamars.filter((k) => k.status === "KOSONG").length;
  const kamarTerisi  = kamars.filter((k) => k.status === "TERISI").length;
  const totalPenyewa = users.filter((u) => u.role === "PENYEWA").length;
  const sewasAktif   = sewas.filter((s) => s.status === "AKTIF").length;

  const stats = [
    { title: "Total Kamar",   value: totalKamar,   note: "Semua kamar",          icon: BedDouble,       color: "blue"   },
    { title: "Kamar Kosong",  value: kamarKosong,  note: "Belum ditempati",      icon: BedDouble,       color: "green"  },
    { title: "Kamar Terisi",  value: kamarTerisi,  note: "Sedang ditempati",     icon: BedDouble,       color: "red"    },
    { title: "Total Penyewa", value: totalPenyewa, note: "Penyewa terdaftar",    icon: UsersRound,      color: "purple" },
    { title: "Sewa Aktif",    value: sewasAktif,   note: "Sewa sedang berjalan", icon: Clock3,          color: "orange" },
  ];

  const quickLinks = [
    { to: "/admin/kamar",      label: "Kelola Kamar",  value: totalKamar,   icon: BedDouble        },
    { to: "/admin/penyewa",    label: "Data Penyewa",  value: totalPenyewa, icon: UsersRound       },
    { to: "/admin/pembayaran", label: "Pembayaran",    value: "—",          icon: CircleDollarSign },
    { to: "/admin/laporan",    label: "Laporan",       value: "—",          icon: ArrowUpRight     },
  ];

  return (
    <main style={{ minHeight: "100vh", backgroundColor: T.blush, padding: "28px 20px", fontFamily: T.fontUi }}>
      <style>{css}</style>
      <div style={{ maxWidth: 1280, margin: "0 auto" }}>

        {/* Header */}
        <header style={{ marginBottom: 32 }}>
          <h1 style={{ fontFamily: T.fontDisp, fontSize: "clamp(1.8rem,4vw,2.5rem)", fontWeight: 600, color: T.ink, marginBottom: 6 }}>
            Dashboard Admin
          </h1>
          <p style={{ fontSize: "0.88rem", color: T.textSub }}>Kelola kamar, penyewa, dan pembayaran kosan.</p>
        </header>

        {/* Stats */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))", gap: 16, marginBottom: 28 }}>
          {stats.map((stat) => <StatCard key={stat.title} {...stat} />)}
        </div>

        {/* Quick links */}
        <p style={{ fontSize: "0.75rem", fontWeight: 700, color: T.textSub, letterSpacing: "0.07em", marginBottom: 12 }}>
          Akses Cepat
        </p>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 14 }}>
          {quickLinks.map(({ to, label, value, icon: Icon }) => (
            <Link key={to} to={to} className="dash-ql">
              <div style={{ width: 44, height: 44, borderRadius: 11, backgroundColor: T.blushDeep, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                <Icon size={21} color={T.pinkVivid} />
              </div>
              <div style={{ minWidth: 0 }}>
                <p style={{ fontSize: "0.78rem", color: T.textSub, marginBottom: 2 }}>{label}</p>
                <p style={{ fontFamily: T.fontDisp, fontSize: "1.6rem", fontWeight: 700, color: T.ink, lineHeight: 1 }}>{value}</p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </main>
  );
}
