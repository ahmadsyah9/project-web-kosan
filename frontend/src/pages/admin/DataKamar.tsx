import { useState, useEffect } from "react";
import { Plus, Search, Home } from "lucide-react";
import api from "../../lib/api";
import PageHeader from "./components/PageHeader";
import { Card, Button, Input } from "../../components/UI";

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

  const rows = kamars
    .filter((kamar) => kamar.nomor.toLowerCase().includes(query.toLowerCase()))
    .map((kamar, index) => ({
      no: String(index + 1).padStart(2, "0"),
      id: kamar.id,
      nomor: kamar.nomor,
      harga: kamar.harga,
      fasilitas: kamar.fasilitas || "Standar",
      status: kamar.status === "KOSONG" ? "Kosong" : "Terisi",
    }));

  if (loading) {
    return (
      <main className="min-h-screen p-4 md:p-6 lg:p-8" style={{ backgroundColor: colors.pink_light }}>
        <p className="text-center" style={{ color: colors.text_secondary }}>Memuat...</p>
      </main>
    );
  }

  const kosongCount = kamars.filter(k => k.status === "KOSONG").length;
  const terisiCount = kamars.filter(k => k.status === "TERISI").length;

  return (
    <main className="min-h-screen p-4 md:p-6 lg:p-8" style={{ backgroundColor: colors.pink_light }}>
      <div className="max-w-7xl mx-auto">
        <PageHeader
          title="Data kamar"
          subtitle="Kelola kamar dan status ketersediaan."
        >
          <Button variant="primary" size="sm" onClick={() => setShowModal(true)} className="self-start md:self-auto">
            <Plus size={16} /> Tambah kamar
          </Button>
        </PageHeader>

        {/* Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
          <Card variant="elevated" padding="md">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium" style={{ color: colors.text_secondary }}>Total Kamar</span>
              <Home size={18} style={{ color: colors.pink_primary }} />
            </div>
            <p className="text-2xl font-semibold" style={{ color: colors.text_primary }}>{kamars.length}</p>
            <p className="text-xs mt-1" style={{ color: colors.text_secondary }}>Semua kamar</p>
          </Card>
          <Card variant="elevated" padding="md">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium" style={{ color: colors.text_secondary }}>Kosong</span>
              <Home size={18} style={{ color: "#10b981" }} />
            </div>
            <p className="text-2xl font-semibold" style={{ color: "#059669" }}>{kosongCount}</p>
            <p className="text-xs mt-1" style={{ color: colors.text_secondary }}>Tersedia untuk booking</p>
          </Card>
          <Card variant="elevated" padding="md">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium" style={{ color: colors.text_secondary }}>Terisi</span>
              <Home size={18} style={{ color: colors.pink_accent }} />
            </div>
            <p className="text-2xl font-semibold" style={{ color: colors.pink_accent }}>{terisiCount}</p>
            <p className="text-xs mt-1" style={{ color: colors.text_secondary }}>Sudah ditempati</p>
          </Card>
        </div>

        {/* Search */}
        <div className="mb-5">
          <Input
            placeholder="Cari kamar..."
            icon={<Search size={16} />}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            fullWidth
          />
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
                      style={{
                        borderBottom: idx < rows.length - 1 ? `1px solid ${colors.border_soft}` : undefined,
                      }}
                      onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = colors.pink_light)}
                      onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = "transparent")}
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
                        <span
                          className="inline-block px-3 py-1.5 rounded-full text-xs font-semibold"
                          style={{
                            backgroundColor: row.status === "Kosong" ? "#D1FAE5" : colors.pink_soft,
                            color: row.status === "Kosong" ? "#065F46" : colors.text_primary,
                          }}
                        >
                          {row.status}
                        </span>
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
        </Card>

        {/* Modal Tambah Kamar */}
        {showModal && (
          <div
            className="fixed inset-0 flex items-center justify-center p-4 z-50"
            style={{ backgroundColor: "rgba(41, 35, 42, 0.5)" }}
            onClick={() => !submitting && setShowModal(false)}
          >
            <div className="w-full max-w-md" onClick={(e) => e.stopPropagation()}>
              <Card variant="elevated" padding="lg">
                <h2 className="text-xl font-semibold mb-4" style={{ color: colors.text_primary }}>
                  Tambah Kamar Baru
                </h2>
                <form onSubmit={handleAddKamar} className="space-y-4">
                  <div>
                    <label className="block text-sm font-semibold mb-1.5" style={{ color: colors.text_primary }}>
                      Nomor Kamar <span style={{ color: "#ef4444" }}>*</span>
                    </label>
                    <input
                      type="text"
                      value={formData.nomor}
                      onChange={(e) => setFormData({ ...formData, nomor: e.target.value })}
                      placeholder="Contoh: 101, A1"
                      className="w-full px-3 py-2 rounded-lg border-2 focus:outline-none text-sm"
                      style={{
                        borderColor: colors.border_soft,
                        backgroundColor: "white",
                        color: colors.text_primary,
                      }}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold mb-1.5" style={{ color: colors.text_primary }}>
                      Harga (Rp/bulan) <span style={{ color: "#ef4444" }}>*</span>
                    </label>
                    <input
                      type="number"
                      value={formData.harga}
                      onChange={(e) => setFormData({ ...formData, harga: e.target.value })}
                      placeholder="Contoh: 500000"
                      className="w-full px-3 py-2 rounded-lg border-2 focus:outline-none text-sm"
                      style={{
                        borderColor: colors.border_soft,
                        backgroundColor: "white",
                        color: colors.text_primary,
                      }}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold mb-1.5" style={{ color: colors.text_primary }}>
                      Fasilitas <span style={{ color: colors.text_secondary }}>(Opsional)</span>
                    </label>
                    <input
                      type="text"
                      value={formData.fasilitas}
                      onChange={(e) => setFormData({ ...formData, fasilitas: e.target.value })}
                      placeholder="Contoh: AC, WiFi, Kasur"
                      className="w-full px-3 py-2 rounded-lg border-2 focus:outline-none text-sm"
                      style={{
                        borderColor: colors.border_soft,
                        backgroundColor: "white",
                        color: colors.text_primary,
                      }}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold mb-1.5" style={{ color: colors.text_primary }}>
                      Status
                    </label>
                    <select
                      value={formData.status}
                      onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg border-2 focus:outline-none text-sm"
                      style={{
                        borderColor: colors.border_soft,
                        backgroundColor: "white",
                        color: colors.text_primary,
                      }}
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
              </Card>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
