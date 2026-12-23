import { useState, useEffect } from "react";
import { Plus, Search, Home } from "lucide-react";
import api from "../../lib/api";
import PageHeader from "./components/PageHeader";
import { Button, Input } from "../../components/UI";

interface Kamar {
  id: number;
  nomor: string;
  harga: number;
  fasilitas: string | null;
  status: string;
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
    background: linear-gradient(135deg, rgba(255,255,255,.0), rgba(255,255,255,.0) 55%, rgba(255,255,255,.0));
    -webkit-backdrop-filter: blur(1px) saturate(180%);
    backdrop-filter: blur(4px) saturate(180%);
    border: 1px solid rgba(255,255,255,.7);
    box-shadow:
      0 10px 30px rgba(217,107,145,.18),
      inset 0 1px 1px rgba(255,255,255,.95),
      inset 0 -8px 20px rgba(255,255,255,.12);
  }
  .lg-input input, .lg-field {
    background: rgba(255,255,255,.2) !important;
    -webkit-backdrop-filter: blur(4px) saturate(180%);
    backdrop-filter: blur(4px) saturate(180%);
    border: 1px solid rgba(255,255,255,.8) !important;
    border-radius: 16px !important;
    box-shadow: 0 6px 20px rgba(217,107,145,.14), inset 0 1px 1px rgba(255,255,255,.95);
  }
  .lg-field:focus { outline: 2px solid #D96B91; outline-offset: 1px; }
  .lg-row { transition: background-color .2s ease; }
  .lg-row:hover { background-color: rgba(255,255,255,.3); }
`;

// Bola warna di belakang kaca, supaya efek tembusnya terlihat
function Background() {
  const blobs = [
    { color: colors.pink_primary, className: "w-96 h-96 -top-24 -left-20" },
    { color: colors.pink_soft, className: "w-[30rem] h-[30rem] top-1/3 -right-32" },
    { color: colors.pink_accent, className: "w-72 h-72 top-52 left-1/3 opacity-50" },
    { color: colors.pink_soft, className: "w-96 h-96 -bottom-24 left-10" },
  ];

  return (
    <div aria-hidden="true" className="absolute inset-0 overflow-hidden pointer-events-none">
      {blobs.map((blob, i) => (
        <div
          key={i}
          className={`absolute rounded-full blur-2xl ${blob.className}`}
          style={{ backgroundColor: blob.color }}
        />
      ))}
    </div>
  );
}

// Latar halaman bersama untuk tampilan loading dan utama
function Page({ children }: { children: React.ReactNode }) {
  return (
    <main
      className="relative isolate min-h-screen p-4 md:p-6 lg:p-8"
      style={{ backgroundColor: colors.pink_light }}
    >
      <style>{glassStyles}</style>
      <Background />
      <div className="relative max-w-7xl mx-auto">{children}</div>
    </main>
  );
}

const fieldClass = "lg-field w-full px-3 py-2 text-sm";
const labelClass = "block text-sm font-semibold mb-1.5";

export default function DataKamar() {
  const [kamars, setKamars] = useState<Kamar[]>([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    nomor: "",
    harga: "",
    fasilitas: "",
    status: "KOSONG",
  });
  const [submitting, setSubmitting] = useState(false);
  const [updatingStatusId, setUpdatingStatusId] = useState<number | null>(null);

  useEffect(() => {
    const fetchKamars = async () => {
      try {
        const response = await api.get("/kamar");
        const kamarData = response.data.data || response.data || [];
        setKamars(Array.isArray(kamarData) ? kamarData : []);
      } catch (err) {
        console.error("Error fetching kamar:", err);
        setKamars([]);
      } finally {
        setLoading(false);
      }
    };

    fetchKamars();

    const interval = setInterval(fetchKamars, 15000);
    return () => clearInterval(interval);
  }, []);

  const handleAddKamar = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.nomor || !formData.harga) {
      alert("Nomor dan harga harus diisi");
      return;
    }

    try {
      setSubmitting(true);
      await api.post("/kamar", {
        nomor: formData.nomor,
        harga: parseInt(formData.harga),
        fasilitas: formData.fasilitas || "",
        status: formData.status,
      });
      setShowModal(false);
      setFormData({ nomor: "", harga: "", fasilitas: "", status: "KOSONG" });

      const response = await api.get("/kamar");
      const kamarData = response.data.data || response.data || [];
      setKamars(Array.isArray(kamarData) ? kamarData : []);
      alert("Kamar berhasil ditambahkan");
    } catch (err: any) {
      console.error("Error adding kamar:", err);
      alert(err.response?.data?.message || "Gagal menambahkan kamar");
    } finally {
      setSubmitting(false);
    }
  };

  const handleStatusChange = async (kamarId: number, status: "KOSONG" | "TERISI") => {
    setUpdatingStatusId(kamarId);
    try {
      await api.put(`/kamar/${kamarId}`, { status });
      setKamars((current) =>
        current.map((kamar) =>
          kamar.id === kamarId ? { ...kamar, status } : kamar
        )
      );
    } catch (err: any) {
      console.error("Error updating kamar status:", err);
      alert(err.response?.data?.message || "Gagal mengubah status kamar");
    } finally {
      setUpdatingStatusId(null);
    }
  };

  const rows = kamars
    .filter((kamar) => kamar.nomor.toLowerCase().includes(query.toLowerCase()))
    .map((kamar, index) => ({
      no: String(index + 1).padStart(2, "0"),
      id: kamar.id,
      nomor: kamar.nomor,
      harga: kamar.harga,
      fasilitas: kamar.fasilitas || "Standar",
      statusValue: kamar.status,
      status: kamar.status === "KOSONG" ? "Kosong" : "Terisi",
    }));

  if (loading) {
    return (
      <Page>
        <p className="text-center" style={{ color: colors.text_secondary }}>Memuat...</p>
      </Page>
    );
  }

  const kosongCount = kamars.filter(k => k.status === "KOSONG").length;
  const terisiCount = kamars.filter(k => k.status === "TERISI").length;

  const stats = [
    { label: "Total Kamar", value: kamars.length, note: "Semua kamar", icon: colors.pink_primary, text: colors.text_primary },
    { label: "Kosong", value: kosongCount, note: "Tersedia untuk booking", icon: "#E88BA8", text: "#D96B91" },
    { label: "Terisi", value: terisiCount, note: "Sudah ditempati", icon: colors.pink_accent, text: colors.pink_accent },
  ];

  return (
    <Page>
      <PageHeader title="Data kamar" subtitle="Kelola kamar dan status ketersediaan.">
        <Button variant="primary" size="sm" onClick={() => setShowModal(true)} className="self-start md:self-auto">
          <Plus size={16} /> Tambah kamar
        </Button>
      </PageHeader>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        {stats.map((stat) => (
          <div key={stat.label} className="lg-glass p-5">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium" style={{ color: colors.text_secondary }}>{stat.label}</span>
              <Home size={18} style={{ color: stat.icon }} />
            </div>
            <p className="text-2xl font-semibold" style={{ color: stat.text }}>{stat.value}</p>
            <p className="text-xs mt-1" style={{ color: colors.text_secondary }}>{stat.note}</p>
          </div>
        ))}
      </div>

      {/* Search */}
      <div className="lg-input mb-5">
        <Input
          placeholder="Cari kamar..."
          icon={<Search size={16} />}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          fullWidth
        />
      </div>

      {/* Table */}
      <div className="lg-glass overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead
              style={{
                backgroundColor: "rgba(255,241,245,.35)",
                borderBottom: `2px solid ${colors.border_soft}`,
              }}
            >
              <tr>
                {["No", "Nomor Kamar", "Harga", "Fasilitas", "Status"].map((head) => (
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
                    key={row.id}
                    className="lg-row"
                    style={{
                      borderBottom: idx < rows.length - 1 ? `1px solid ${colors.border_soft}` : undefined,
                    }}
                  >
                    <td className="px-6 py-4 whitespace-nowrap text-sm" style={{ color: colors.text_secondary }}>
                      {row.no}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold" style={{ color: colors.text_primary }}>
                      Kamar {row.nomor}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium" style={{ color: colors.text_primary }}>
                      Rp {row.harga.toLocaleString("id-ID")}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm" style={{ color: colors.text_secondary }}>
                      {row.fasilitas}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                      <select
                        value={row.statusValue}
                        onChange={(e) =>
                          handleStatusChange(
                            row.id,
                            e.target.value as "KOSONG" | "TERISI"
                          )
                        }
                        disabled={updatingStatusId === row.id}
                        className="px-3 py-1.5 rounded-full text-xs font-semibold border border-white/70 cursor-pointer disabled:cursor-wait"
                        style={{
                          backgroundColor:
                            row.statusValue === "KOSONG" ? "#F8C8D8" : colors.pink_soft,
                          color: colors.text_primary,
                        }}
                        aria-label={`Ubah status Kamar ${row.nomor}`}
                      >
                        <option value="KOSONG">Kosong</option>
                        <option value="TERISI">Terisi</option>
                      </select>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={5} className="px-6 py-10 text-center">
                    <Home size={36} className="mx-auto mb-2" style={{ color: colors.pink_primary }} />
                    <span className="text-sm" style={{ color: colors.text_secondary }}>
                      Belum ada kamar
                    </span>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Tambah Kamar */}
      {showModal && (
        <div
          className="fixed inset-0 flex items-center justify-center p-4 z-50"
          style={{ backgroundColor: "rgba(41, 35, 42, 0.3)" }}
          onClick={() => !submitting && setShowModal(false)}
        >
          {/* Kaca modal lebih pekat supaya form tetap terbaca */}
          <div
            className="lg-glass w-full max-w-md p-6"
            style={{ background: "rgba(255,255,255,.75)", backdropFilter: "blur(16px)" }}
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="text-xl font-semibold mb-4" style={{ color: colors.text_primary }}>
              Tambah Kamar Baru
            </h2>
            <form onSubmit={handleAddKamar} className="space-y-4">
              <div>
                <label className={labelClass} style={{ color: colors.text_primary }}>
                  Nomor Kamar <span style={{ color: "#ef4444" }}>*</span>
                </label>
                <input
                  type="text"
                  value={formData.nomor}
                  onChange={(e) => setFormData({ ...formData, nomor: e.target.value })}
                  placeholder="Contoh: 101, A1"
                  className={fieldClass}
                  style={{ color: colors.text_primary }}
                />
              </div>
              <div>
                <label className={labelClass} style={{ color: colors.text_primary }}>
                  Harga (Rp/bulan) <span style={{ color: "#ef4444" }}>*</span>
                </label>
                <input
                  type="number"
                  value={formData.harga}
                  onChange={(e) => setFormData({ ...formData, harga: e.target.value })}
                  placeholder="Contoh: 500000"
                  className={fieldClass}
                  style={{ color: colors.text_primary }}
                />
              </div>
              <div>
                <label className={labelClass} style={{ color: colors.text_primary }}>
                  Fasilitas <span style={{ color: colors.text_secondary }}>(Opsional)</span>
                </label>
                <input
                  type="text"
                  value={formData.fasilitas}
                  onChange={(e) => setFormData({ ...formData, fasilitas: e.target.value })}
                  placeholder="Contoh: AC, WiFi, Kasur"
                  className={fieldClass}
                  style={{ color: colors.text_primary }}
                />
              </div>
              <div>
                <label className={labelClass} style={{ color: colors.text_primary }}>
                  Status
                </label>
                <select
                  value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                  className={fieldClass}
                  style={{ color: colors.text_primary }}
                >
                  <option value="KOSONG">Kosong</option>
                  <option value="TERISI">Terisi</option>
                </select>
              </div>
              <div className="flex gap-3 pt-2">
                <Button
                  variant="secondary"
                  fullWidth
                  onClick={() => setShowModal(false)}
                  disabled={submitting}
                >
                  Batal
                </Button>
                <Button
                  variant="primary"
                  fullWidth
                  type="submit"
                  disabled={submitting}
                  loading={submitting}
                >
                  Simpan
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </Page>
  );
}