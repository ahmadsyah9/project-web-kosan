import { useState, useEffect } from "react";
import { Plus, Search, Trash2, Users } from "lucide-react";
import api from "../../lib/api";
import PageHeader from "./components/PageHeader";
import Status from "./components/Status";
import authService from "../../services/authServices";
import { Button, Input } from "../../components/UI";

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

const colors = {
  pink_primary: "#E88BA8",
  pink_soft: "#F8C8D8",
  pink_light: "#FFF1F5",
  pink_accent: "#D96B91",
  text_primary: "#29232A",
  text_secondary: "#77717A",
  border_soft: "#F2DCE5",
};

const T = {
  ink: "rgba(20,5,30,0.9)", inkSoft: "rgba(20,5,30,0.88)",
  blush: "#ff7eb6", blushDeep: "rgba(255,255,255,0.55)", roseLine: "rgba(255,255,255,0.35)",
  pinkVivid: "rgba(20,5,30,0.9)", textSub: "rgba(60,10,40,0.65)",
  fontUi: '"Poppins", system-ui, sans-serif',
  fontDisp: '"Poppins", system-ui, sans-serif',
};

const css = `
  .dp-card { background:rgba(255,255,255,0.55); backdrop-filter:blur(40px) saturate(200%); -webkit-backdrop-filter:blur(40px) saturate(200%); border:1px solid rgba(255,255,255,0.5); border-radius:16px; box-shadow:0 4px 20px rgba(180,60,100,0.1),inset 0 1px 0 rgba(60,10,40,0.5); }
  .dp-input input { background:rgba(255,255,255,0.55) !important; backdrop-filter:blur(10px) !important; border:1px solid rgba(255,255,255,0.5) !important; border-radius:12px !important; color:#ffffff !important; font-family:${T.fontUi} !important; }
  .dp-row { transition:background-color .15s; }
  .dp-row:hover { background-color:rgba(255,255,255,0.12) !important; }
  .dp-modal { background:rgba(255,255,255,0.55); backdrop-filter:blur(40px) saturate(200%); -webkit-backdrop-filter:blur(40px) saturate(200%); border:1px solid rgba(255,255,255,0.55); border-radius:20px; box-shadow:0 20px 60px rgba(0,0,0,0.18),inset 0 1px 0 rgba(255,255,255,0.7); }
`;

function Page({ children }: { children: React.ReactNode }) {
  return (
    <main style={{ minHeight:"100vh", backgroundColor:T.blush, padding:"24px 20px", fontFamily:T.fontUi }}>
      <style>{css}</style>
      <div style={{ maxWidth:1280, margin:"0 auto" }}>{children}</div>
    </main>
  );
}

export default function DataPenyewa() {
  const [users, setUsers] = useState<User[]>([]);
  const [sewas, setSewas] = useState<Sewa[]>([]);
  const [kamars, setKamars] = useState<Kamar[]>([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deleting, setDeleting] = useState<number | null>(null);
  const [showDeleteDialog, setShowDeleteDialog] = useState<number | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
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
          setUsers(Array.isArray(usersRes.data.data) ? usersRes.data.data : []);
        } catch (userErr: any) {
          console.error("Users error:", userErr);
          setError(userErr.response?.data?.message || "Gagal load users");
        }

        // Fetch all sewas
        try {
          const sewasRes = await api.get("/sewa");
          setSewas(Array.isArray(sewasRes.data.data) ? sewasRes.data.data : []);
        } catch (sewaErr: any) {
          console.error("Sewas error:", sewaErr);
        }

        // Fetch all kamars
        try {
          const kamarsRes = await api.get("/kamar");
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

    // Setup polling untuk auto-update data setiap 15 detik tanpa reload
    const interval = setInterval(fetchData, 15000);
    return () => clearInterval(interval);
  }, []);

  const handleDeleteUser = async (userId: number) => {
    setDeleting(userId);
    try {
      await api.delete(`/user/${userId}`);
      setUsers(users.filter(u => u.id !== userId));
      setShowDeleteDialog(null);
    } catch (err: any) {
      alert(err.response?.data?.message || "Gagal menghapus penyewa");
    } finally {
      setDeleting(null);
    }
  };

  const rows = users
    .filter((user) => user.role === "PENYEWA")
    .filter((user) => user.nama.toLowerCase().includes(query.toLowerCase()))
    .map((user) => {
      const userSewa = sewas.find((s) => s.userId === user.id && s.status === "AKTIF");
      const kamar = userSewa ? kamars.find((k) => k.id === userSewa.kamarId) : null;

      return {
        id: user.id,
        no: String(user.id).padStart(2, "0"),
        name: user.nama,
        phone: user.noHp || "-",
        ktp: user.noKtp || "-",
        room: kamar?.nomor || "-",
        status: userSewa ? "Aktif" : "Belum pesan",
      };
    });

  if (loading) {
    return <Page><p style={{ textAlign:"center", fontSize:"0.88rem", color:T.textSub }}>Memuat…</p></Page>;
  }

  if (error) {
    return <Page><div className="dp-card" style={{ padding:32, textAlign:"center" }}><p style={{ color:"#BE123C" }}>{error}</p></div></Page>;
  }

  return (
    <Page>
      <PageHeader title="Data Penyewa" subtitle="Kelola identitas dan kamar yang ditempati.">
        <Button variant="primary" size="sm" className="self-start md:self-auto">
          <Plus size={16} /> Tambah Penyewa
        </Button>
      </PageHeader>

      <div className="dp-input" style={{ marginBottom:20 }}>
        <Input placeholder="Cari penyewa..." icon={<Search size={16} />} value={query} onChange={(e) => setQuery(e.target.value)} fullWidth />
      </div>

      <div className="dp-card" style={{ overflow:"hidden", padding:0 }}>
        <div style={{ overflowX:"auto" }}>
          <table style={{ width:"100%", borderCollapse:"collapse" }}>
            <thead style={{ backgroundColor:T.blushDeep, borderBottom:`1px solid ${T.roseLine}` }}>
              <tr>
                {["No","Nama","HP","KTP","Kamar","Status","Aksi"].map((h) => (
                  <th key={h} style={{ padding:"12px 20px", textAlign:"left", fontSize:"0.75rem", fontWeight:700, color:T.textSub, letterSpacing:"0.06em" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.length > 0 ? (
                rows.map((row) => (
                  <tr key={row.id} className="dp-row" style={{ borderBottom:`1px solid ${T.roseLine}` }}>
                    <td style={{ padding:"13px 20px", fontSize:"0.82rem", color:T.textSub }}>{row.no}</td>
                    <td style={{ padding:"13px 20px", fontSize:"0.88rem", fontWeight:700, color:T.ink }}>{row.name}</td>
                    <td style={{ padding:"13px 20px", fontSize:"0.85rem", color:T.textSub }}>{row.phone}</td>
                    <td style={{ padding:"13px 20px", fontSize:"0.85rem", color:T.textSub }}>{row.ktp}</td>
                    <td style={{ padding:"13px 20px", fontSize:"0.88rem", fontWeight:600, color:T.ink }}>{row.room}</td>
                    <td style={{ padding:"13px 20px" }}><Status status={row.status} /></td>
                    <td style={{ padding:"13px 20px" }}>
                      <button
                        onClick={() => setShowDeleteDialog(row.id)}
                        disabled={deleting === row.id}
                        style={{ padding:7, borderRadius:8, color:"#DC2626", background:"none", border:"none", cursor:"pointer", display:"flex" }}
                        title="Hapus penyewa"
                        aria-label={`Hapus ${row.name}`}
                      >
                        <Trash2 size={16} />
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={7} style={{ padding:"40px 20px", textAlign:"center" }}>
                    <Users size={36} style={{ margin:"0 auto 8px", color:T.pinkVivid, opacity:0.3 }} />
                    <span style={{ fontSize:"0.88rem", color:T.textSub }}>Belum ada penyewa</span>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showDeleteDialog && (
        <div
          style={{ position:"fixed", inset:0, display:"flex", alignItems:"center", justifyContent:"center", padding:16, zIndex:50, backgroundColor:"rgba(17,17,17,0.5)" }}
          onClick={() => deleting === null && setShowDeleteDialog(null)}
        >
          <div className="dp-modal" style={{ width:"100%", maxWidth:400, padding:24 }} onClick={(e) => e.stopPropagation()}>
            <h3 style={{ textAlign:"left", fontFamily:T.fontDisp, fontSize:"1.3rem", fontWeight:600, color:T.ink, marginBottom:8 }}>Hapus Penyewa?</h3>
            <p style={{ fontSize:"0.88rem", color:T.textSub, marginBottom:24, lineHeight:1.65 }}>
              Penyewa dan semua data terkait (booking, sewa, tagihan) akan dihapus. Tindakan ini tidak bisa dibatalkan.
            </p>
            <div style={{ display:"flex", gap:12 }}>
              <Button variant="secondary" fullWidth onClick={() => setShowDeleteDialog(null)} disabled={deleting !== null}>Batal</Button>
              <Button variant="primary" fullWidth onClick={() => handleDeleteUser(showDeleteDialog)} disabled={deleting !== null} loading={deleting === showDeleteDialog} className="!bg-red-600 hover:!bg-red-700">
                {deleting === showDeleteDialog ? "Menghapus…" : "Hapus"}
              </Button>
            </div>
          </div>
        </div>
      )}
    </Page>
  );
}