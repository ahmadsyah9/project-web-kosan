import { useState, useEffect } from "react";
import { Search, AlertCircle, TrendingUp, TrendingDown, Zap } from "lucide-react";
import api from "../../lib/api";
import PageHeader from "./components/PageHeader";
import { Card, Input } from "../../components/UI";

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
      no: String(index + 1).padStart(2, "0"),
      judul: item.judul,
      kategori: item.kategori,
      prioritas: item.prioritas,
      status: "Belum ditangani",
      tanggal: item.createdAt ? new Date(item.createdAt).toLocaleDateString("id-ID") : "-",
    }));

  const stats = {
    total: laporan.length,
    tinggi: laporan.filter(l => l.prioritas === "TINGGI").length,
    sedang: laporan.filter(l => l.prioritas === "SEDANG").length,
    rendah: laporan.filter(l => l.prioritas === "RENDAH").length,
  };

  if (loading) {
    return (
      <main className="min-h-screen p-4 md:p-6 lg:p-8" style={{ backgroundColor: colors.pink_light }}>
        <p className="text-center" style={{ color: colors.text_secondary }}>Memuat...</p>
      </main>
    );
  }

  return (
    <main className="min-h-screen p-4 md:p-6 lg:p-8" style={{ backgroundColor: colors.pink_light }}>
      <div className="max-w-7xl mx-auto">
        <PageHeader
          title="Laporan Masalah"
          subtitle="Kelola laporan masalah dari penyewa."
        />

        {/* Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <Card variant="elevated" padding="md">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium" style={{ color: colors.text_secondary }}>Total Laporan</span>
              <AlertCircle size={18} style={{ color: colors.pink_primary }} />
            </div>
            <p className="text-2xl font-semibold" style={{ color: colors.text_primary }}>{stats.total}</p>
            <p className="text-xs mt-1" style={{ color: colors.text_secondary }}>Semua laporan masalah</p>
          </Card>
          <Card variant="elevated" padding="md">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium" style={{ color: colors.text_secondary }}>Prioritas Tinggi</span>
              <TrendingUp size={18} style={{ color: "#dc2626" }} />
            </div>
            <p className="text-2xl font-semibold" style={{ color: "#991b1b" }}>{stats.tinggi}</p>
            <p className="text-xs mt-1" style={{ color: colors.text_secondary }}>Butuh segera ditangani</p>
          </Card>
          <Card variant="elevated" padding="md">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium" style={{ color: colors.text_secondary }}>Prioritas Sedang</span>
              <Zap size={18} style={{ color: "#d97706" }} />
            </div>
            <p className="text-2xl font-semibold" style={{ color: "#b45309" }}>{stats.sedang}</p>
            <p className="text-xs mt-1" style={{ color: colors.text_secondary }}>Dalam antrian penanganan</p>
          </Card>
          <Card variant="elevated" padding="md">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium" style={{ color: colors.text_secondary }}>Prioritas Rendah</span>
              <TrendingDown size={18} style={{ color: "#10b981" }} />
            </div>
            <p className="text-2xl font-semibold" style={{ color: "#059669" }}>{stats.rendah}</p>
            <p className="text-xs mt-1" style={{ color: colors.text_secondary }}>Dapat ditangani kemudian</p>
          </Card>
        </div>

        {/* Filter & Search */}
        <div className="mb-5 flex flex-col md:flex-row gap-3">
          <div className="flex-1">
            <Input
              placeholder="Cari laporan..."
              icon={<Search size={16} />}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              fullWidth
            />
          </div>
          <div className="flex gap-2 flex-wrap">
            {(["ALL", "TINGGI", "SEDANG", "RENDAH"] as const).map((f) => {
              const active = filterPrioritas === f;
              return (
                <button
                  key={f}
                  onClick={() => setFilterPrioritas(f)}
                  className="px-3 py-2 rounded-full font-semibold text-xs transition whitespace-nowrap"
                  style={{
                    backgroundColor: active ? colors.pink_primary : "white",
                    color: active ? "white" : colors.text_primary,
                    border: `2px solid ${active ? colors.pink_primary : colors.border_soft}`,
                  }}
                >
                  {f === "ALL" ? "Semua" : f}
                </button>
              );
            })}
          </div>
        </div>

        {/* Table */}
        <Card variant="elevated" padding="none" className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead
                style={{
                  backgroundColor: colors.pink_light,
                  borderBottom: `2px solid ${colors.border_soft}`,
                }}
              >
                <tr>
                  {["No", "Judul", "Kategori", "Prioritas", "Tanggal", "Status"].map((head) => (
                    <th
                      key={head}
                      className="px-6 py-3.5 text-left text-xs font-semibold uppercase tracking-wider"
                      style={{ color: colors.text_secondary }}
                    >
                      {head}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.length > 0 ? (
                  rows.map((row, idx) => (
                    <tr
                      key={idx}
                      style={{
                        borderBottom: idx < rows.length - 1 ? `1px solid ${colors.border_soft}` : undefined,
                      }}
                      onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = colors.pink_light)}
                      onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = "transparent")}
                    >
                      <td className="px-6 py-4 whitespace-nowrap text-sm" style={{ color: colors.text_secondary }}>
                        {row.no}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium" style={{ color: colors.text_primary }}>
                        {row.judul}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm" style={{ color: colors.text_secondary }}>
                        {row.kategori}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm">
                        <span
                          className="inline-block px-2.5 py-1 rounded-full text-xs font-semibold"
                          style={{
                            backgroundColor:
                              row.prioritas === "TINGGI" ? "#FEE2E2" :
                              row.prioritas === "SEDANG" ? "#FEF3C7" : "#D1FAE5",
                            color:
                              row.prioritas === "TINGGI" ? "#991b1b" :
                              row.prioritas === "SEDANG" ? "#92400E" : "#065F46",
                          }}
                        >
                          {row.prioritas}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm" style={{ color: colors.text_secondary }}>
                        {row.tanggal}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm">
                        <span
                          className="inline-block px-3 py-1.5 rounded-full text-xs font-semibold"
                          style={{
                            backgroundColor: colors.pink_soft,
                            color: colors.text_primary,
                          }}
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
                      <span className="text-sm" style={{ color: colors.text_secondary }}>
                        Belum ada laporan
                      </span>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </main>
  );
}
