import { useState, useEffect } from "react";
import { Search, FileText } from "lucide-react";
import PageHeader from "./components/PageHeader";
import api from "../../lib/api";
import { Card, Badge } from "../../components/UI";

interface Pembayaran {
  id: number;
  tagihanId: number;
  jumlah: number;
  metode: string;
  status: string;
  tanggalBayar?: string;
  createdAt: string;
  approvedBy?: number;
  approvedAt?: string;
  catatanAdmin?: string;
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

export default function Pembayaran() {
  const [pembayaran, setPembayaran] = useState<Pembayaran[]>([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<"ALL" | "SUKSES" | "PENDING" | "GAGAL" | "MENUNGGU_VERIFIKASI">("ALL");
  const [selectedId, setSelectedId] = useState<number | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Admin ambil semua pembayaran
        const response = await api.get("/pembayaran");
        const result = response.data;
        const all = Array.isArray(result.data) ? result.data : [];
        // Sort by date descending
        setPembayaran(all.sort((a: Pembayaran, b: Pembayaran) =>
          new Date(b.tanggalBayar || b.createdAt).getTime() -
          new Date(a.tanggalBayar || a.createdAt).getTime()
        ));
      } catch (err) {
        console.error("Error fetching pembayaran:", err);
        setPembayaran([]);
      } finally {
        setLoading(false);
      }
    };

    fetchData();

    // Setup polling untuk auto-update data setiap 20 detik tanpa reload
    const interval = setInterval(fetchData, 20000);
    return () => clearInterval(interval);
  }, []);

  const getStatusVariant = (status: string) => {
    switch (status) {
      case "SUKSES":
        return "success";
      case "PENDING":
      case "MENUNGGU_VERIFIKASI":
        return "warning";
      case "GAGAL":
        return "danger";
      default:
        return "default";
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case "SUKSES":
        return "Lunas";
      case "PENDING":
        return "Pending";
      case "MENUNGGU_VERIFIKASI":
        return "Menunggu Verifikasi";
      case "GAGAL":
        return "Ditolak";
      default:
        return status;
    }
  };

  const filteredPembayaran = pembayaran.filter((item) => {
    const matchesQuery =
      item.metode.toLowerCase().includes(query.toLowerCase()) ||
      item.jumlah.toString().includes(query);
    const matchesFilter = filter === "ALL" ? true : item.status === filter;
    return matchesQuery && matchesFilter;
  });

  const stats = {
    total: pembayaran.length,
    sukses: pembayaran.filter(p => p.status === "SUKSES").length,
    pending: pembayaran.filter(p => p.status === "PENDING" || p.status === "MENUNGGU_VERIFIKASI").length,
    gagal: pembayaran.filter(p => p.status === "GAGAL").length,
    totalValue: pembayaran
      .filter(p => p.status === "SUKSES")
      .reduce((sum, p) => sum + p.jumlah, 0)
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
          title="Riwayat Pembayaran"
          subtitle="Semua transaksi pembayaran dari penyewa"
        />

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <Card variant="elevated" padding="md">
            <p className="text-sm mb-2" style={{ color: colors.text_secondary }}>Total Transaksi</p>
            <p className="text-2xl font-bold" style={{ color: colors.text_primary }}>{stats.total}</p>
          </Card>
          <Card variant="elevated" padding="md" className="border-2" style={{ borderColor: '#10b981' }}>
            <p className="text-sm font-medium mb-2" style={{ color: '#10b981' }}>Total Lunas</p>
            <p className="text-2xl font-bold" style={{ color: '#10b981' }}>
              Rp {stats.totalValue.toLocaleString("id-ID")}
            </p>
          </Card>
          <Card variant="elevated" padding="md" className="border-2" style={{ borderColor: '#f59e0b' }}>
            <p className="text-sm font-medium mb-2" style={{ color: '#f59e0b' }}>Menunggu</p>
            <p className="text-2xl font-bold" style={{ color: '#f59e0b' }}>{stats.pending}</p>
          </Card>
          <Card variant="elevated" padding="md" className="border-2" style={{ borderColor: '#ef4444' }}>
            <p className="text-sm font-medium mb-2" style={{ color: '#ef4444' }}>Ditolak</p>
            <p className="text-2xl font-bold" style={{ color: '#ef4444' }}>{stats.gagal}</p>
          </Card>
        </div>

        {/* Search & Filter */}
        <div className="mb-5 flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search
              size={16}
              className="absolute left-3 top-1/2 -translate-y-1/2"
              style={{ color: colors.text_secondary }}
            />
            <input
              type="text"
              placeholder="Cari pembayaran..."
              className="w-full pl-10 pr-4 py-2 rounded-lg text-sm focus:outline-none focus:ring-2 transition"
              style={{
                border: `2px solid ${colors.border_soft}`,
                color: colors.text_primary,
              }}
              onFocus={(e) => e.currentTarget.style.borderColor = colors.pink_primary}
              onBlur={(e) => e.currentTarget.style.borderColor = colors.border_soft}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
          <div className="flex gap-2 flex-wrap">
            {(["ALL", "SUKSES", "PENDING", "MENUNGGU_VERIFIKASI", "GAGAL"] as const).map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className="px-4 py-2 rounded-lg font-medium text-sm transition"
                style={{
                  backgroundColor: filter === f ? colors.pink_primary : 'white',
                  color: filter === f ? 'white' : colors.text_primary,
                  border: `2px solid ${filter === f ? colors.pink_primary : colors.border_soft}`,
                }}
              >
                {f === "ALL"
                  ? "Semua"
                  : f === "SUKSES"
                  ? "Lunas"
                  : f === "PENDING"
                  ? "Pending"
                  : f === "MENUNGGU_VERIFIKASI"
                  ? "Verifikasi"
                  : "Ditolak"}
              </button>
            ))}
          </div>
        </div>

        {/* Table */}
        {filteredPembayaran.length > 0 ? (
          <Card variant="elevated" padding="none" className="overflow-hidden">
            <table className="w-full">
              <thead style={{ backgroundColor: colors.pink_soft, borderBottom: `2px solid ${colors.border_soft}` }}>
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider" style={{ color: colors.text_primary }}>
                    No
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider" style={{ color: colors.text_primary }}>
                    Tanggal
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider" style={{ color: colors.text_primary }}>
                    Nominal
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider" style={{ color: colors.text_primary }}>
                    Metode
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider" style={{ color: colors.text_primary }}>
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider" style={{ color: colors.text_primary }}>
                    Aksi
                  </th>
                </tr>
              </thead>
              <tbody style={{ borderColor: colors.border_soft }}>
                {filteredPembayaran.map((item, index) => (
                  <tr key={item.id} className="hover:bg-pink-50 transition" style={{ borderBottom: `1px solid ${colors.border_soft}` }}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm" style={{ color: colors.text_primary }}>
                      {String(index + 1).padStart(2, "0")}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm" style={{ color: colors.text_primary }}>
                      {item.tanggalBayar
                        ? new Date(item.tanggalBayar).toLocaleDateString("id-ID")
                        : new Date(item.createdAt).toLocaleDateString("id-ID")}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium" style={{ color: colors.text_primary }}>
                      Rp {item.jumlah.toLocaleString("id-ID")}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm" style={{ color: colors.text_secondary }}>
                      {item.metode === "TRANSFER_BANK" ? "Transfer Bank" : item.metode}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                      <Badge variant={getStatusVariant(item.status)} size="sm">
                        {getStatusLabel(item.status)}
                      </Badge>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                      <button
                        onClick={() => setSelectedId(selectedId === item.id ? null : item.id)}
                        className="transition inline-flex items-center gap-1 px-3 py-1 rounded"
                        style={{ color: colors.pink_primary }}
                        onMouseEnter={(e) => e.currentTarget.style.backgroundColor = colors.pink_soft}
                        onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                      >
                        <FileText size={14} /> {selectedId === item.id ? "Tutup" : "Detail"}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* Detail Rows */}
            {selectedId !== null && (
              <div style={{ backgroundColor: colors.pink_soft, borderTop: `2px solid ${colors.border_soft}` }} className="p-6">
                {(() => {
                  const p = filteredPembayaran.find(item => item.id === selectedId);
                  if (!p) return null;

                  return (
                    <div className="max-w-4xl">
                      <h3 className="text-lg font-semibold mb-4" style={{ color: colors.text_primary }}>
                        Detail Pembayaran #{p.id}
                      </h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                          <p className="text-sm mb-1" style={{ color: colors.text_secondary }}>Tagihan ID</p>
                          <p className="text-lg font-semibold" style={{ color: colors.text_primary }}>#{p.tagihanId}</p>
                        </div>
                        <div>
                          <p className="text-sm mb-1" style={{ color: colors.text_secondary }}>Nominal</p>
                          <p className="text-lg font-semibold" style={{ color: colors.text_primary }}>
                            Rp {p.jumlah.toLocaleString("id-ID")}
                          </p>
                        </div>
                        <div>
                          <p className="text-sm mb-1" style={{ color: colors.text_secondary }}>Tanggal Pembayaran</p>
                          <p className="text-lg font-semibold" style={{ color: colors.text_primary }}>
                            {p.tanggalBayar
                              ? new Date(p.tanggalBayar).toLocaleDateString("id-ID")
                              : "-"}
                          </p>
                        </div>
                        <div>
                          <p className="text-sm mb-1" style={{ color: colors.text_secondary }}>Metode</p>
                          <p className="text-lg font-semibold" style={{ color: colors.text_primary }}>{p.metode}</p>
                        </div>
                      </div>

                      {p.catatanAdmin && (
                        <div className="mt-4 p-4 rounded" style={{ backgroundColor: colors.pink_light, border: `2px solid ${colors.border_soft}` }}>
                          <p className="text-sm font-medium mb-1" style={{ color: colors.pink_primary }}>Catatan Admin:</p>
                          <p className="text-sm" style={{ color: colors.text_secondary }}>{p.catatanAdmin}</p>
                        </div>
                      )}
                    </div>
                  );
                })()}
              </div>
            )}
          </Card>
        ) : (
          <Card variant="elevated" padding="lg" className="text-center">
            <p style={{ color: colors.text_secondary }}>Tidak ada pembayaran dengan filter ini</p>
          </Card>
        )}
      </div>
    </main>
  );
}