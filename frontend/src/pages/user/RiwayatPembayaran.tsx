import { Card, GlassPage } from "../../components/GlassPage";
import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  Eye,
  CheckCircle,
  Clock,
  XCircle,
  Receipt,
  Wallet,
  Hourglass,
  X,
  Download,
} from "lucide-react";
import { pembayaranService } from "../../services/tagihanService";
import { Button, Badge } from "../../components/UI";

interface Pembayaran {
  id: number;
  tagihanId: number;
  jumlah: number;
  metode: string;
  status: string;
  buktiTransfer?: string;
  catatanAdmin?: string;
  tanggalBayar?: string;
  createdAt: string;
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

export default function RiwayatPembayaran() {
  const [pembayaran, setPembayaran] = useState<Pembayaran[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [filter, setFilter] = useState<"ALL" | "SUKSES" | "PENDING" | "MENUNGGU_VERIFIKASI" | "GAGAL">("ALL");

  useEffect(() => {
    const fetchData = async () => {
      try {
        const data = await pembayaranService.getMyPembayaran();
        // Sort by date descending (newest first)
        setPembayaran((data || []).sort((a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        ));
      } catch (err) {
        console.error("Error fetching pembayaran:", err);
        setPembayaran([]);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
    const interval = setInterval(fetchData, 30000);
    return () => clearInterval(interval);
  }, []);

  const getStatusLabel = (status: string) => {
    switch (status) {
      case "SUKSES":
        return "Lunas";
      case "PENDING":
        return "Menunggu Verifikasi";
      case "MENUNGGU_VERIFIKASI":
        return "Menunggu Verifikasi Admin";
      case "GAGAL":
        return "Ditolak";
      default:
        return status;
    }
  };

  const renderStatusBadge = (status: string, size: "sm" | "md" = "sm") => {
    const label = getStatusLabel(status);
    if (status === "SUKSES") {
      return (
        <Badge variant="success" size={size}>
          <CheckCircle size={13} className="inline mr-1 -mt-0.5" />
          {label}
        </Badge>
      );
    }
    if (status === "PENDING" || status === "MENUNGGU_VERIFIKASI") {
      return (
        <Badge variant="warning" size={size}>
          <Clock size={13} className="inline mr-1 -mt-0.5" />
          {label}
        </Badge>
      );
    }
    if (status === "GAGAL") {
      return (
        <Badge variant="danger" size={size}>
          <XCircle size={13} className="inline mr-1 -mt-0.5" />
          {label}
        </Badge>
      );
    }
    return <Badge variant="default" size={size}>{label}</Badge>;
  };

  const filteredPembayaran = pembayaran.filter((p) =>
    filter === "ALL" ? true : p.status === filter
  );

  const stats = {
    total: pembayaran.length,
    sukses: pembayaran.filter(p => p.status === "SUKSES").length,
    pending: pembayaran.filter(p => p.status === "PENDING" || p.status === "MENUNGGU_VERIFIKASI").length,
    gagal: pembayaran.filter(p => p.status === "GAGAL").length,
    totalLunas: pembayaran
      .filter(p => p.status === "SUKSES")
      .reduce((sum, p) => sum + p.jumlah, 0)
  };

  if (loading) {
    return (
      <GlassPage className="min-h-screen p-4 md:p-6 lg:p-8">
        <p className="text-center" style={{ color: colors.text_secondary }}>Memuat...</p>
      </GlassPage>
    );
  }

  return (
    <GlassPage className="min-h-screen p-4 md:p-6 lg:p-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <Link
            to="/dashboard"
            className="inline-flex items-center gap-1.5 text-sm font-semibold mb-4 rounded-lg px-2 py-1 transition"
            style={{ color: colors.pink_accent }}
            onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = colors.pink_soft)}
            onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = "transparent")}
          >
            <ArrowLeft size={16} /> Kembali
          </Link>
          <h1 className="text-3xl md:text-4xl font-semibold mb-1" style={{ color: colors.text_primary, textAlign:"left" }}>
            Riwayat Pembayaran
          </h1>
          <p className="text-sm" style={{ color: colors.text_secondary }}>
            Lihat semua riwayat transaksi pembayaran Anda
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <Card variant="elevated" padding="md">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium" style={{ color: colors.text_secondary }}>Total Transaksi</span>
              <Receipt size={18} style={{ color: colors.pink_primary }} />
            </div>
            <p className="text-2xl font-semibold" style={{ color: colors.text_primary }}>{stats.total}</p>
            <p className="text-xs mt-1" style={{ color: colors.text_secondary }}>Semua pembayaran</p>
          </Card>
          <Card variant="elevated" padding="md">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium" style={{ color: colors.text_secondary }}>Total Lunas</span>
              <Wallet size={18} style={{ color: "#10b981" }} />
            </div>
            <p className="text-2xl font-semibold" style={{ color: "#059669" }}>
              Rp {stats.totalLunas.toLocaleString("id-ID")}
            </p>
            <p className="text-xs mt-1" style={{ color: colors.text_secondary }}>{stats.sukses} transaksi sukses</p>
          </Card>
          <Card variant="elevated" padding="md">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium" style={{ color: colors.text_secondary }}>Menunggu Verifikasi</span>
              <Hourglass size={18} style={{ color: "#d97706" }} />
            </div>
            <p className="text-2xl font-semibold" style={{ color: "#b45309" }}>{stats.pending}</p>
            <p className="text-xs mt-1" style={{ color: colors.text_secondary }}>Sedang diproses admin</p>
          </Card>
          <Card variant="elevated" padding="md">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium" style={{ color: colors.text_secondary }}>Ditolak</span>
              <XCircle size={18} style={{ color: "#ef4444" }} />
            </div>
            <p className="text-2xl font-semibold" style={{ color: "#dc2626" }}>{stats.gagal}</p>
            <p className="text-xs mt-1" style={{ color: colors.text_secondary }}>Perlu diperbaiki</p>
          </Card>
        </div>

        {/* Filter */}
        <div className="mb-5 flex gap-2 flex-wrap">
          {(["ALL", "SUKSES", "PENDING", "GAGAL"] as const).map((f) => {
            const active = filter === f;
            return (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className="px-4 py-2 rounded-full font-semibold text-sm transition"
                style={{
                  backgroundColor: active ? colors.pink_primary : "white",
                  color: active ? "white" : colors.text_primary,
                  border: `2px solid ${active ? colors.pink_primary : colors.border_soft}`,
                }}
              >
                {f === "ALL"
                  ? "Semua"
                  : f === "SUKSES"
                  ? "Lunas"
                  : f === "PENDING"
                  ? "Menunggu"
                  : "Ditolak"}
              </button>
            );
          })}
        </div>

        {/* Table */}
        {filteredPembayaran.length > 0 ? (
          <Card variant="elevated" padding="none" className="overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead style={{ backgroundColor: colors.pink_light, borderBottom: `2px solid ${colors.border_soft}` }}>
                  <tr>
                    {["Tanggal", "Nominal", "Metode", "Status", "Aksi"].map((head) => (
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
                  {filteredPembayaran.map((p, idx) => (
                    <tr
                      key={p.id}
                      style={{
                        borderBottom: idx < filteredPembayaran.length - 1 ? `1px solid ${colors.border_soft}` : undefined,
                      }}
                      onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = colors.pink_light)}
                      onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = "transparent")}
                    >
                      <td className="px-6 py-4 whitespace-nowrap text-sm" style={{ color: colors.text_primary }}>
                        {new Date(p.createdAt).toLocaleDateString("id-ID", {
                          year: "numeric",
                          month: "short",
                          day: "numeric",
                        })}
                        <br />
                        <span className="text-xs" style={{ color: colors.text_secondary }}>
                          {new Date(p.createdAt).toLocaleTimeString("id-ID", {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold" style={{ color: colors.text_primary }}>
                        Rp {p.jumlah.toLocaleString("id-ID")}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm" style={{ color: colors.text_secondary }}>
                        {p.metode === "TRANSFER_BANK"
                          ? "Transfer Bank (VA)"
                          : p.metode}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm">
                        {renderStatusBadge(p.status)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm">
                        <Button variant="secondary" size="sm" onClick={() => setSelectedId(p.id)}>
                          <Eye size={14} /> Detail
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        ) : (
          <Card variant="elevated" padding="lg" className="text-center">
            <Receipt size={40} className="mx-auto mb-3" style={{ color: colors.pink_primary }} />
            <p style={{ color: colors.text_secondary }}>Belum ada riwayat pembayaran</p>
          </Card>
        )}
      </div>

      {/* Detail Modal */}
      {selectedId !== null && (
        <div
          className="fixed inset-0 flex items-center justify-center p-4 z-50"
          style={{ backgroundColor: "rgba(41, 35, 42, 0.5)" }}
          onClick={() => setSelectedId(null)}
        >
          <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            {(() => {
              const p = pembayaran.find((item) => item.id === selectedId);
              if (!p) return null;

              return (
                <Card variant="elevated" padding="lg">
                  <div className="space-y-6">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <h2 className="text-2xl font-semibold" style={{ color: colors.text_primary, textAlign:"left" }}>
                          Detail Pembayaran
                        </h2>
                        <p className="text-sm mt-1" style={{ color: colors.text_secondary }}>
                          ID Pembayaran: #{p.id}
                        </p>
                      </div>
                      <button
                        onClick={() => setSelectedId(null)}
                        aria-label="Tutup"
                        className="p-1.5 rounded-lg transition"
                        style={{ color: colors.text_secondary }}
                        onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = colors.pink_light)}
                        onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = "transparent")}
                      >
                        <X size={20} />
                      </button>
                    </div>

                    {/* Info Grid */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="rounded-xl p-4" style={{ backgroundColor: colors.pink_light }}>
                        <p className="text-xs font-medium uppercase tracking-wide" style={{ color: colors.text_secondary }}>Nominal</p>
                        <p className="text-lg font-semibold mt-1" style={{ color: colors.pink_accent }}>
                          Rp {p.jumlah.toLocaleString("id-ID")}
                        </p>
                      </div>
                      <div className="rounded-xl p-4" style={{ backgroundColor: colors.pink_light }}>
                        <p className="text-xs font-medium uppercase tracking-wide" style={{ color: colors.text_secondary }}>Metode</p>
                        <p className="text-lg font-semibold mt-1" style={{ color: colors.text_primary }}>
                          {p.metode === "TRANSFER_BANK" ? "Transfer Bank (VA)" : p.metode}
                        </p>
                      </div>
                      <div className="rounded-xl p-4" style={{ backgroundColor: colors.pink_light }}>
                        <p className="text-xs font-medium uppercase tracking-wide mb-1.5" style={{ color: colors.text_secondary }}>Status</p>
                        {renderStatusBadge(p.status, "md")}
                      </div>
                      <div className="rounded-xl p-4" style={{ backgroundColor: colors.pink_light }}>
                        <p className="text-xs font-medium uppercase tracking-wide" style={{ color: colors.text_secondary }}>Tanggal Pembayaran</p>
                        <p className="text-lg font-semibold mt-1" style={{ color: colors.text_primary }}>
                          {p.tanggalBayar
                            ? new Date(p.tanggalBayar).toLocaleDateString("id-ID")
                            : "-"}
                        </p>
                      </div>
                    </div>

                    {/* Bukti Transfer */}
                    {p.buktiTransfer && (
                      <div style={{ borderTop: `2px solid ${colors.border_soft}` }} className="pt-4">
                        <p className="text-sm font-semibold mb-2" style={{ color: colors.text_primary }}>
                          Bukti Transfer:
                        </p>
                        {p.buktiTransfer.startsWith("data:") ? (
                          <div className="space-y-3">
                            <img
                              src={p.buktiTransfer}
                              alt="Bukti transfer"
                              className="w-full max-h-96 object-contain rounded-lg"
                              style={{ border: `2px solid ${colors.border_soft}` }}
                            />
                            <a
                              href={p.buktiTransfer}
                              download={`bukti-${p.id}.png`}
                              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-white text-sm font-semibold transition"
                              style={{ backgroundColor: colors.pink_primary }}
                              onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = colors.pink_accent)}
                              onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = colors.pink_primary)}
                            >
                              <Download size={14} /> Download
                            </a>
                          </div>
                        ) : (
                          <a
                            href={p.buktiTransfer}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="underline text-sm"
                            style={{ color: colors.pink_accent }}
                          >
                            Lihat Bukti Transfer
                          </a>
                        )}
                      </div>
                    )}

                    {/* Admin Notes */}
                    {p.catatanAdmin && (
                      <div
                        className="rounded-xl p-4"
                        style={{
                          backgroundColor: p.status === "GAGAL" ? "#FEF2F2" : colors.pink_light,
                          border: `1px solid ${p.status === "GAGAL" ? "#FECACA" : colors.border_soft}`,
                        }}
                      >
                        <p
                          className="text-sm font-semibold"
                          style={{ color: p.status === "GAGAL" ? "#991b1b" : colors.text_primary }}
                        >
                          {p.status === "GAGAL" ? "Alasan Penolakan:" : "Catatan Admin:"}
                        </p>
                        <p
                          className="text-sm mt-1"
                          style={{ color: p.status === "GAGAL" ? "#b91c1c" : colors.text_secondary }}
                        >
                          {p.catatanAdmin}
                        </p>
                      </div>
                    )}

                    {/* Timeline Info */}
                    <div style={{ borderTop: `2px solid ${colors.border_soft}` }} className="pt-4 text-xs" >
                      <p style={{ color: colors.text_secondary }}>
                        Dibuat:{" "}
                        {new Date(p.createdAt).toLocaleDateString("id-ID", {
                          year: "numeric",
                          month: "long",
                          day: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </p>
                    </div>

                    <Button variant="secondary" fullWidth onClick={() => setSelectedId(null)}>
                      Tutup
                    </Button>
                  </div>
                </Card>
              );
            })()}
          </div>
        </div>
      )}
    </GlassPage>
  );
}
