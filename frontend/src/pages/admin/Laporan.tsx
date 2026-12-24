import { useState, useEffect } from "react";
import { Search, AlertCircle, TrendingUp, TrendingDown, Zap } from "lucide-react";
import PageHeader from "./components/PageHeader";
import { Input } from "../../components/UI";

interface LaporanMasalah {
  id: number;
  userId: number;
  kategori: string;
  judul: string;
  deskripsi: string;
  prioritas: string;
  createdAt?: string;
}

const T = {
  ink: "rgba(20,5,30,0.9)", textSub: "rgba(60,10,40,0.65)",
  blush: "#ff7eb6", blushDeep: "rgba(255,255,255,0.55)",
  roseLine: "rgba(255,255,255,0.55)",
  pinkVivid: "rgba(20,5,30,0.9)",
  fontUi: '"Poppins", system-ui, sans-serif',
  fontDisp: '"Poppins", system-ui, sans-serif',
};

const css = `
  .lp-card { background:rgba(255,255,255,0.55); backdrop-filter:blur(40px) saturate(200%); -webkit-backdrop-filter:blur(40px) saturate(200%); border:1px solid rgba(255,255,255,0.5); border-radius:16px; box-shadow:0 4px 20px rgba(180,60,100,0.1),inset 0 1px 0 rgba(60,10,40,0.5); }
  .lp-input input { background:rgba(255,255,255,0.55) !important; backdrop-filter:blur(10px) !important; border:1px solid rgba(255,255,255,0.5) !important; border-radius:12px !important; color:#ffffff !important; font-family:${T.fontUi} !important; }
  .lp-pill { padding:6px 14px; border-radius:99px; font-size:.8rem; font-weight:600; border:1.5px solid rgba(255,255,255,0.45); background:rgba(255,255,255,0.55); color:rgba(20,5,30,0.88); cursor:pointer; transition:all 150ms; backdrop-filter:blur(8px); }
  .lp-pill.active { background:rgba(255,255,255,0.2); color:#fff; border-color:rgba(255,255,255,0.5); }
  .lp-pill:not(.active):hover { border-color:rgba(60,10,40,0.65); background:rgba(255,255,255,0.55); }
  .lp-row { transition:background-color .15s; }
  .lp-row:hover { background-color:rgba(255,255,255,0.12) !important; }
`;

function Page({ children }: { children: React.ReactNode }) {
  return (
    <main style={{ minHeight:"100vh", backgroundColor:T.blush, padding:"24px 20px", fontFamily:T.fontUi }}>
      <style>{css}</style>
      <div style={{ maxWidth:1280, margin:"0 auto" }}>{children}</div>
    </main>
  );
}

const prioritasStyle: Record<string, { bg: string; color: string }> = {
  TINGGI: { bg: "rgba(244,63,94,0.15)",  color: "rgba(20,5,30,0.9)" },
  SEDANG: { bg: "rgba(249,115,22,0.15)", color: "rgba(20,5,30,0.9)" },
  RENDAH: { bg: "rgba(34,197,94,0.15)",  color: "rgba(20,5,30,0.9)" },
};

export default function Laporan() {
  const [laporan, setLaporan] = useState<LaporanMasalah[]>([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [filterPrioritas, setFilterPrioritas] = useState<"ALL" | "TINGGI" | "SEDANG" | "RENDAH">("ALL");

  useEffect(() => {
    const fetchData = async () => {
      try {
        const saved = localStorage.getItem("kosan-laporan");
        const data = saved ? JSON.parse(saved) : [];
        setLaporan(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error("Error fetching laporan:", err);
        setLaporan([]);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
    const interval = setInterval(fetchData, 20000);
    return () => clearInterval(interval);
  }, []);

  const rows = laporan
    .filter((item) => item.judul.toLowerCase().includes(query.toLowerCase()))
    .filter((item) => filterPrioritas === "ALL" || item.prioritas === filterPrioritas)
    .map((item, index) => ({
      id: item.id,
      no: String(index + 1).padStart(2, "0"),
      judul: item.judul,
      kategori: item.kategori,
      prioritas: item.prioritas,
      status: "Belum ditangani",
      tanggal: item.createdAt ? new Date(item.createdAt).toLocaleDateString("id-ID") : "-",
    }));

  const count = (prioritas: string) => laporan.filter((l) => l.prioritas === prioritas).length;

  const stats = [
    { label: "Total Laporan", value: laporan.length, note: "Semua laporan masalah", Icon: AlertCircle, icon: T.pinkVivid, text: T.ink },
    { label: "Prioritas Tinggi", value: count("TINGGI"), note: "Butuh segera ditangani", Icon: TrendingUp, icon: "#D96B91", text: "#29232A" },
    { label: "Prioritas Sedang", value: count("SEDANG"), note: "Dalam antrian penanganan", Icon: Zap, icon: "#E88BA8", text: "#29232A" },
    { label: "Prioritas Rendah", value: count("RENDAH"), note: "Dapat ditangani kemudian", Icon: TrendingDown, icon: "#F8C8D8", text: "#29232A" },
  ];

  if (loading) {
    return <Page><p style={{ textAlign:"center", fontSize:"0.88rem", color:T.textSub }}>Memuat…</p></Page>;
  }

  return (
    <Page>
      <PageHeader title="Laporan Masalah" subtitle="Kelola laporan masalah dari penyewa." align="left" />

      {/* Stats */}
      <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit,minmax(170px,1fr))", gap:16, marginBottom:24 }}>
        {stats.map(({ label, value, note, Icon }) => (
          <div key={label} className="lp-card" style={{ padding:"18px 20px" }}>
            <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:8 }}>
              <span style={{ fontSize:"0.82rem", fontWeight:600, color:T.textSub }}>{label}</span>
              <Icon size={16} color={T.pinkVivid} />
            </div>
            <p style={{ fontFamily:T.fontDisp, fontSize:"2rem", fontWeight:700, color:T.ink, lineHeight:1 }}>{value}</p>
            <p style={{ fontSize:"0.75rem", color:T.textSub, marginTop:6 }}>{note}</p>
          </div>
        ))}
      </div>

      {/* Filter & Search */}
      <div style={{ display:"flex", flexWrap:"wrap", gap:12, marginBottom:20, alignItems:"center" }}>
        <div className="lp-input" style={{ flex:1, minWidth:200 }}>
          <Input placeholder="Cari laporan..." icon={<Search size={16} />} value={query} onChange={(e) => setQuery(e.target.value)} fullWidth />
        </div>
        <div style={{ display:"flex", gap:8, flexWrap:"wrap" }}>
          {(["ALL","TINGGI","SEDANG","RENDAH"] as const).map((f) => (
            <button key={f} onClick={() => setFilterPrioritas(f)} className={`lp-pill${filterPrioritas===f?" active":""}`}>
              {f === "ALL" ? "Semua" : f}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="lp-card" style={{ overflow:"hidden", padding:0 }}>
        <div style={{ overflowX:"auto" }}>
          <table style={{ width:"100%", borderCollapse:"collapse" }}>
            <thead style={{ backgroundColor:T.blushDeep, borderBottom:`1px solid ${T.roseLine}` }}>
              <tr>
                {["No","Judul","Kategori","Prioritas","Tanggal","Status"].map((h) => (
                  <th key={h} style={{ padding:"12px 20px", textAlign:"left", fontSize:"0.75rem", fontWeight:700, color:T.textSub, letterSpacing:"0.06em" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.length > 0 ? (
                rows.map((row) => (
                  <tr key={row.id} className="lp-row" style={{ borderBottom:`1px solid ${T.roseLine}` }}>
                    <td style={{ padding:"13px 20px", fontSize:"0.82rem", color:T.textSub }}>{row.no}</td>
                    <td style={{ padding:"13px 20px", fontSize:"0.88rem", fontWeight:700, color:T.ink }}>{row.judul}</td>
                    <td style={{ padding:"13px 20px", fontSize:"0.85rem", color:T.textSub }}>{row.kategori}</td>
                    <td style={{ padding:"13px 20px" }}>
                      <span style={{ padding:"4px 10px", borderRadius:99, fontSize:"0.75rem", fontWeight:700, ...((prioritasStyle[row.prioritas] ?? prioritasStyle.RENDAH) as any) }}>
                        {row.prioritas}
                      </span>
                    </td>
                    <td style={{ padding:"13px 20px", fontSize:"0.85rem", color:T.textSub }}>{row.tanggal}</td>
                    <td style={{ padding:"13px 20px" }}>
                      <span style={{ padding:"4px 10px", borderRadius:99, fontSize:"0.75rem", fontWeight:700, backgroundColor:"rgba(255,255,255,0.1)", color:T.pinkVivid }}>
                        {row.status}
                      </span>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} style={{ padding:"40px 20px", textAlign:"center" }}>
                    <AlertCircle size={36} style={{ margin:"0 auto 8px", color:T.pinkVivid, opacity:0.3 }} />
                    <span style={{ fontSize:"0.88rem", color:T.textSub }}>Belum ada laporan</span>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </Page>
  );
}