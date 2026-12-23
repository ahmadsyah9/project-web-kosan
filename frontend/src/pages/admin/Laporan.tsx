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

const colors = {
  pink_primary: "#E88BA8",
  pink_soft: "#F8C8D8",
  pink_light: "#FFF1F5",
  pink_accent: "#D96B91",
  text_primary: "#29232A",
  text_secondary: "#77717A",
  border_soft: "#F2DCE5",
};

const glassStyles = `
  .lg-glass {
    border-radius: 24px;
    background: linear-gradient(135deg, rgba(255,255,255,.22), rgba(255,255,255,.02) 55%, rgba(255,255,255,.12));
    -webkit-backdrop-filter: blur(4px) saturate(180%);
    backdrop-filter: blur(4px) saturate(180%);
    border: 1px solid rgba(255,255,255,.7);
    box-shadow:
      0 10px 30px rgba(217,107,145,.18),
      inset 0 1px 1px rgba(255,255,255,.95),
      inset 0 -8px 20px rgba(255,255,255,.12);
  }
  .lg-input input, .lg-pill {
    background: rgba(255,255,255,.2);
    -webkit-backdrop-filter: blur(4px) saturate(180%);
    backdrop-filter: blur(4px) saturate(180%);
    border: 1px solid rgba(255,255,255,.8);
    box-shadow: 0 6px 20px rgba(217,107,145,.14), inset 0 1px 1px rgba(255,255,255,.95);
  }
  .lg-input input { background: rgba(255,255,255,.2) !important; border-color: rgba(255,255,255,.8) !important; border-radius: 16px !important; }
  .lg-row { transition: background-color .2s ease; }
  .lg-row:hover { background-color: rgba(255,255,255,.3); }
`;

const blobs = [
  { color: colors.pink_primary, className: "w-96 h-96 -top-24 -left-20" },
  { color: colors.pink_soft, className: "w-[30rem] h-[30rem] top-1/3 -right-32" },
  { color: colors.pink_accent, className: "w-72 h-72 top-52 left-1/3 opacity-50" },
  { color: colors.pink_soft, className: "w-96 h-96 -bottom-24 left-10" },
];

// Latar halaman bersama untuk tampilan loading dan utama
function Page({ children }: { children: React.ReactNode }) {
  return (
    <main className="relative isolate min-h-screen p-4 md:p-6 lg:p-8" style={{ backgroundColor: colors.pink_light }}>
      <style>{glassStyles}</style>
      <div aria-hidden="true" className="absolute inset-0 overflow-hidden pointer-events-none">
        {blobs.map((blob, i) => (
          <div key={i} className={`absolute rounded-full blur-2xl ${blob.className}`} style={{ backgroundColor: blob.color }} />
        ))}
      </div>
      <div className="relative max-w-7xl mx-auto">{children}</div>
    </main>
  );
}

const prioritasStyle: Record<string, { backgroundColor: string; color: string }> = {
  TINGGI: { backgroundColor: "#F8C8D8", color: "#29232A" },
  SEDANG: { backgroundColor: "#FFF1F5", color: "#D96B91" },
  RENDAH: { backgroundColor: "#F8C8D8", color: "#29232A" },
};

export default function Laporan() {
  const [laporan, setLaporan] = useState<LaporanMasalah[]>([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [filterPrioritas, setFilterPrioritas] = useState<"ALL" | "TINGGI" | "SEDANG" | "RENDAH">("ALL");

  useEffect(() => {
    const fetchData = async () => {
      try {
        // TODO: Implement laporan endpoint di backend
        // const response = await api.get("/laporan");
        // setLaporan(response.data.data || []);
        setLaporan([]);
      } catch (err) {
        console.error("Error fetching laporan:", err);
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
    { label: "Total Laporan", value: laporan.length, note: "Semua laporan masalah", Icon: AlertCircle, icon: colors.pink_primary, text: colors.text_primary },
    { label: "Prioritas Tinggi", value: count("TINGGI"), note: "Butuh segera ditangani", Icon: TrendingUp, icon: "#D96B91", text: "#29232A" },
    { label: "Prioritas Sedang", value: count("SEDANG"), note: "Dalam antrian penanganan", Icon: Zap, icon: "#E88BA8", text: "#29232A" },
    { label: "Prioritas Rendah", value: count("RENDAH"), note: "Dapat ditangani kemudian", Icon: TrendingDown, icon: "#F8C8D8", text: "#29232A" },
  ];

  if (loading) {
    return (
      <Page>
        <p className="text-center" style={{ color: colors.text_secondary }}>Memuat...</p>
      </Page>
    );
  }

  return (
    <Page>
      <PageHeader title="Laporan Masalah" subtitle="Kelola laporan masalah dari penyewa." />

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {stats.map(({ label, value, note, Icon, icon, text }) => (
          <div key={label} className="lg-glass p-5">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium" style={{ color: colors.text_secondary }}>{label}</span>
              <Icon size={18} style={{ color: icon }} />
            </div>
            <p className="text-2xl font-semibold" style={{ color: text }}>{value}</p>
            <p className="text-xs mt-1" style={{ color: colors.text_secondary }}>{note}</p>
          </div>
        ))}
      </div>

      {/* Filter & Search */}
      <div className="mb-5 flex flex-col md:flex-row gap-3">
        <div className="lg-input flex-1">
          <Input
            placeholder="Cari laporan..."
            icon={<Search size={16} />}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            fullWidth
          />
        </div>
        <div className="flex gap-2 flex-wrap">
          {(["ALL", "TINGGI", "SEDANG", "RENDAH"] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilterPrioritas(f)}
              className="lg-pill px-4 py-2 rounded-full font-semibold text-xs transition whitespace-nowrap"
              style={filterPrioritas === f
                ? { backgroundColor: colors.pink_primary, color: "white" }
                : { color: colors.text_primary }}
            >
              {f === "ALL" ? "Semua" : f}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="lg-glass overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead style={{ backgroundColor: "rgba(255,241,245,.35)", borderBottom: `2px solid ${colors.border_soft}` }}>
              <tr>
                {["No", "Judul", "Kategori", "Prioritas", "Tanggal", "Status"].map((head) => (
                  <th key={head} className="px-6 py-3.5 text-left text-xs font-semibold uppercase tracking-wider" style={{ color: colors.text_secondary }}>
                    {head}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.length > 0 ? (
                rows.map((row, idx) => (
                  <tr
                    key={row.id}
                    className="lg-row text-sm whitespace-nowrap"
                    style={{
                      borderBottom: idx < rows.length - 1 ? `1px solid ${colors.border_soft}` : undefined,
                      color: colors.text_secondary,
                    }}
                  >
                    <td className="px-6 py-4">{row.no}</td>
                    <td className="px-6 py-4 font-medium" style={{ color: colors.text_primary }}>{row.judul}</td>
                    <td className="px-6 py-4">{row.kategori}</td>
                    <td className="px-6 py-4">
                      <span
                        className="inline-block px-2.5 py-1 rounded-full text-xs font-semibold border border-white/70"
                        style={prioritasStyle[row.prioritas] ?? prioritasStyle.RENDAH}
                      >
                        {row.prioritas}
                      </span>
                    </td>
                    <td className="px-6 py-4">{row.tanggal}</td>
                    <td className="px-6 py-4">
                      <span
                        className="inline-block px-3 py-1.5 rounded-full text-xs font-semibold border border-white/70"
                        style={{ backgroundColor: colors.pink_soft, color: colors.text_primary }}
                      >
                        {row.status}
                      </span>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="px-6 py-10 text-center">
                    <AlertCircle size={36} className="mx-auto mb-2" style={{ color: colors.pink_primary }} />
                    <span className="text-sm" style={{ color: colors.text_secondary }}>Belum ada laporan</span>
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