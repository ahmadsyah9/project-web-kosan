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

const T = {
  ink: "rgba(20,5,30,0.9)", inkSoft: "rgba(20,5,30,0.88)",
  blush: "#ff7eb6", blushDeep: "rgba(255,255,255,0.55)", roseLine: "rgba(255,255,255,0.35)",
  pinkVivid: "rgba(20,5,30,0.9)", textSub: "rgba(60,10,40,0.65)",
  fontUi: '"Poppins", system-ui, sans-serif',
  fontDisp: '"Poppins", system-ui, sans-serif',
};

const css = `
  .dk-card { background:rgba(255,255,255,0.55); backdrop-filter:blur(40px) saturate(200%); -webkit-backdrop-filter:blur(40px) saturate(200%); border:1px solid rgba(255,255,255,0.5); border-radius:16px; box-shadow:0 4px 20px rgba(180,60,100,0.1),inset 0 1px 0 rgba(60,10,40,0.5); }
  .dk-input input, .dk-field { background:rgba(255,255,255,0.55) !important; backdrop-filter:blur(10px) !important; border:1px solid rgba(255,255,255,0.5) !important; border-radius:12px !important; color:rgba(35,18,28,0.82) !important; font-family:${T.fontUi} !important; }
  .dk-input input::placeholder, .dk-field::placeholder { color:rgba(55,45,50,0.58) !important; }
  .dk-field:focus { outline:none; border-color:rgba(20,5,30,0.88) !important; box-shadow:0 0 0 3px rgba(255,255,255,0.12) !important; }
  .dk-row { transition: background-color .15s; }
  .dk-row:hover { background-color:rgba(255,255,255,0.12) !important; }
  .dk-modal { background:rgba(255,255,255,0.55); backdrop-filter:blur(40px) saturate(200%); -webkit-backdrop-filter:blur(40px) saturate(200%); border:1px solid rgba(255,255,255,0.55); border-radius:20px; box-shadow:0 20px 60px rgba(0,0,0,0.18),inset 0 1px 0 rgba(255,255,255,0.7); }
`;

function Page({ children }: { children: React.ReactNode }) {
  return (
    <main style={{ minHeight: "100vh", backgroundColor: T.blush, padding: "24px 20px", fontFamily: T.fontUi }}>
      <style>{css}</style>
      <div style={{ maxWidth: 1280, margin: "0 auto" }}>{children}</div>
    </main>
  );
}

const fieldClass = "dk-field w-full px-3 py-2 text-sm";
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
        fasilitas: formData.fasilitas.trim(),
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
    .sort((a, b) => a.nomor.localeCompare(b.nomor, "id", { numeric: true, sensitivity: "base" }))
    .map((kamar) => ({
      no: kamar.nomor,
      id: kamar.id,
      nomor: kamar.nomor,
      harga: kamar.harga,
      fasilitas: kamar.fasilitas || "Kosong",
      statusValue: kamar.status,
      status: kamar.status === "KOSONG" ? "Kosong" : "Terisi",
    }));

  if (loading) {
    return (
      <Page>
        <p style={{ textAlign: "center", fontSize: "0.88rem", color: T.textSub }}>Memuat…</p>
      </Page>
    );
  }

  const kosongCount = kamars.filter(k => k.status === "KOSONG").length;
  const terisiCount = kamars.filter(k => k.status === "TERISI").length;

  const stats = [
    { label: "Total Kamar", value: kamars.length,  note: "Semua kamar",          dot: "black" },
    { label: "Kosong",       value: kosongCount,   note: "Tersedia untuk booking", dot: "black" },
    { label: "Terisi",       value: terisiCount,   note: "Sudah ditempati",        dot: "black" },
  ];

  return (
    <Page>
     <div
  style={{
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
    width: "100%",
  }}
>
  <PageHeader
    title="Data Kamar"
    subtitle="Kelola kamar dan status ketersediaan."
  />

  <Button
    variant="primary"
    size="sm"
    onClick={() => setShowModal(true)}
  >
    <Plus size={16} /> Tambah Kamar
  </Button>
</div>

      {/* Stats */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))", gap: 16, marginBottom: 24 }}>
        {stats.map((s) => (
          <div key={s.label} className="dk-card" style={{ padding: "18px 20px" }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 8 }}>
              <span style={{ fontSize: "0.82rem", fontWeight: 600, color: T.textSub }}>{s.label}</span>
              <Home size={16} color={s.dot} />
            </div>
            <p style={{ fontFamily: T.fontDisp, fontSize: "2rem", fontWeight: 700, color: T.ink, lineHeight: 1 }}>{s.value}</p>
            <p style={{ fontSize: "0.75rem", color: T.textSub, marginTop: 6 }}>{s.note}</p>
          </div>
        ))}
      </div>

      {/* Search */}
      <div className="dk-input" style={{ marginBottom: 20 }}>
        <Input
          placeholder="Cari kamar..."
          icon={<Search size={16} />}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          fullWidth
        />
      </div>

      {/* Table */}
      <div className="dk-card" style={{ overflow: "hidden", padding: 0 }}>
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead style={{ backgroundColor: T.blushDeep, borderBottom: `1px solid ${T.roseLine}` }}>
              <tr>
                {["No", "Nomor Kamar", "Harga", "Fasilitas", "Status"].map((h) => (
                  <th key={h} style={{ padding: "12px 20px", textAlign: "left", fontSize: "0.75rem", fontWeight: 700, color: T.textSub, letterSpacing: "0.06em" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.length > 0 ? (
                rows.map((row) => (
                  <tr key={row.id} className="dk-row" style={{ borderBottom: `1px solid ${T.roseLine}` }}>
                    <td style={{ padding: "14px 20px", fontSize: "0.82rem", color: T.textSub }}>{row.no}</td>
                    <td style={{ padding: "14px 20px", fontSize: "0.88rem", fontWeight: 700, color: T.ink }}>Kamar {row.nomor}</td>
                    <td style={{ padding: "14px 20px", fontSize: "0.88rem", fontWeight: 600, color: T.ink }}>Rp {row.harga.toLocaleString("id-ID")}</td>
                    <td style={{ padding: "14px 20px", fontSize: "0.85rem", color: T.textSub }}>{row.fasilitas}</td>
                    <td style={{ padding: "14px 20px" }}>
                      <select
                        value={row.statusValue}
                        onChange={(e) => handleStatusChange(row.id, e.target.value as "KOSONG" | "TERISI")}
                        disabled={updatingStatusId === row.id}
                        style={{
                          padding: "5px 12px", borderRadius: 99, fontSize: "0.78rem", fontWeight: 700, cursor: "pointer",
                          backgroundColor: row.statusValue === "KOSONG" ? "#F0FDF4" : "#FFF1F2",
                          color: row.statusValue === "KOSONG" ? "#15803D" : "#BE123C",
                          border: `1.5px solid ${row.statusValue === "KOSONG" ? "#BBF7D0" : "#FECDD3"}`,
                          fontFamily: T.fontUi,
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
                  <td colSpan={5} style={{ padding: "40px 20px", textAlign: "center" }}>
                    <Home size={36} style={{ margin: "0 auto 8px", color: T.pinkVivid, opacity: 0.3 }} />
                    <span style={{ fontSize: "0.88rem", color: T.textSub }}>Belum ada kamar</span>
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
          style={{ position: "fixed", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", padding: 16, zIndex: 50, backgroundColor: "rgba(17,17,17,0.5)" }}
          onClick={() => !submitting && setShowModal(false)}
        >
          <div className="dk-modal" style={{ width: "100%", maxWidth: 440, padding: 24 }} onClick={(e) => e.stopPropagation()}>
            <h2 style={{ textAlign:"left", fontFamily: T.fontDisp, fontSize: "1.5rem", fontWeight: 600, color: T.ink, marginBottom: 20 }}>Tambah Kamar Baru</h2>
            <form onSubmit={handleAddKamar} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              <div>
                <label className={labelClass} style={{ color: T.ink }}>Nomor Kamar <span style={{ color: "#ef4444" }}>*</span></label>
                <input type="text" value={formData.nomor} onChange={(e) => setFormData({ ...formData, nomor: e.target.value })} placeholder="Contoh: 101, A1" className={fieldClass} />
              </div>
              <div>
                <label className={labelClass} style={{ color: T.ink }}>Harga (Rp/bulan) <span style={{ color: "#ef4444" }}>*</span></label>
                <input type="number" value={formData.harga} onChange={(e) => setFormData({ ...formData, harga: e.target.value })} placeholder="Contoh: 500000" className={fieldClass} />
              </div>
              <div>
                <label className={labelClass} style={{ color: T.ink }}>Fasilitas <span style={{ color: T.textSub }}>(Opsional)</span></label>
                <input type="text" value={formData.fasilitas} onChange={(e) => setFormData({ ...formData, fasilitas: e.target.value })} placeholder="Contoh: AC, WiFi, Kasur" className={fieldClass} />
              </div>
              <div>
                <label className={labelClass} style={{ color: T.ink }}>Status</label>
                <select value={formData.status} onChange={(e) => setFormData({ ...formData, status: e.target.value })} className={fieldClass}>
                  <option value="KOSONG">Kosong</option>
                  <option value="TERISI">Terisi</option>
                </select>
              </div>
              <div style={{ display: "flex", gap: 12, paddingTop: 8, borderTop: `1px solid ${T.roseLine}` }}>
                <Button variant="secondary" fullWidth onClick={() => setShowModal(false)} disabled={submitting}>Batal</Button>
                <Button variant="primary" fullWidth type="submit" disabled={submitting} loading={submitting}>Simpan</Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </Page>
  );
}