import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, CheckCircle } from "lucide-react";
import api from "../../lib/api";
import { Input } from "../../components/UI";

const T = {
  ink:     "rgba(20,5,30,0.9)",
  inkSoft: "rgba(40,10,25,0.75)",
  textSub: "rgba(60,10,40,0.65)",
  blush:   "#ff7eb6",
  fontUi:  '"Poppins", system-ui, sans-serif',
  fontDisp:'"Poppins", system-ui, sans-serif',
};

const css = `
  .tk-card { background:rgba(255,255,255,0.55); backdrop-filter:blur(40px) saturate(200%); -webkit-backdrop-filter:blur(40px) saturate(200%); border:1px solid rgba(255,255,255,0.5); border-radius:20px; box-shadow:0 4px 24px rgba(180,60,100,0.12),inset 0 1px 0 rgba(255,255,255,0.7); }
  .tk-input input, .tk-textarea {
    background:rgba(255,255,255,0.2) !important;
    backdrop-filter:blur(12px) !important;
    border:1px solid rgba(255,255,255,0.55) !important;
    border-radius:12px !important;
    color:#1a0a12 !important;
    font-family:${T.fontUi} !important;
    box-shadow:inset 0 1px 2px rgba(255,255,255,0.4) !important;
    transition:border-color 160ms, box-shadow 160ms !important;
  }
  .tk-input input:focus, .tk-textarea:focus {
    outline:none !important;
    border-color:rgba(20,5,30,0.88) !important;
    box-shadow:0 0 0 3px rgba(255,255,255,0.25), inset 0 1px 2px rgba(255,255,255,0.4) !important;
  }
  .tk-back { display:inline-flex; align-items:center; gap:6px; font-size:.82rem; font-weight:700; color:${T.ink}; padding:5px 12px; border-radius:8px; margin-bottom:20px; background:rgba(255,255,255,0.15); border:1px solid rgba(255,255,255,0.35); text-decoration:none; transition:background 150ms; }
  .tk-back:hover { background:rgba(255,255,255,0.35); }
  .tk-btn-primary { display:inline-flex; align-items:center; justify-content:center; gap:7px; padding:10px 22px; border-radius:10px; background:rgba(20,5,15,0.78); color:#fff; font-weight:700; font-size:.85rem; font-family:${T.fontUi}; border:1px solid rgba(255,255,255,0.12); cursor:pointer; backdrop-filter:blur(12px); transition:background 160ms,transform 160ms; }
  .tk-btn-primary:hover { background:rgba(40,10,25,0.9); transform:translateY(-1px); box-shadow:0 4px 14px rgba(20,5,15,0.3); }
  .tk-btn-primary:disabled { opacity:.5; cursor:not-allowed; transform:none; }
  .tk-btn-sec { display:inline-flex; align-items:center; justify-content:center; gap:7px; padding:10px 22px; border-radius:10px; background:rgba(255,255,255,0.15); color:${T.inkSoft}; font-weight:600; font-size:.85rem; font-family:${T.fontUi}; border:1.5px solid rgba(255,255,255,0.45); cursor:pointer; transition:all 160ms; text-decoration:none; }
  .tk-btn-sec:hover { background:rgba(255,255,255,0.35); border-color:rgba(60,10,40,0.65); }
`;

// Latar halaman bersama untuk tampilan form dan sukses
function Page({ children }: { children: React.ReactNode }) {
  return (
    <main style={{ minHeight:"100vh", backgroundColor:T.blush, padding:"28px 20px", fontFamily:T.fontUi }}>
      <style>{css}</style>
      <div style={{ maxWidth:640, margin:"0 auto" }}>{children}</div>
    </main>
  );
}

export default function TambahKamar() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const [formData, setFormData] = useState({
    nomor: "",
    harga: "",
    fasilitas: "",
  });

  // Alihkan ke daftar kamar 2 detik setelah sukses, dibatalkan jika halaman ditutup
  useEffect(() => {
    if (!success) return;
    const timer = setTimeout(() => navigate("/admin/kamar", { replace: true }), 2000);
    return () => clearTimeout(timer);
  }, [success, navigate]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setError("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      await api.post("/kamar", {
        nomor: formData.nomor,
        harga: Number(formData.harga),
        fasilitas: formData.fasilitas || null,
      });
      setSuccess(true);
    } catch (err: any) {
      setLoading(false);
      setError(err.response?.data?.message || "Gagal tambah kamar");
    }
  };

  if (success) {
    return (
      <Page>
        <div className="tk-card" style={{ padding:40, textAlign:"center", marginTop:64 }}>
          <div style={{ width:64, height:64, borderRadius:"50%", background:"rgba(21,128,61,0.15)", border:"1.5px solid rgba(21,128,61,0.4)", display:"flex", alignItems:"center", justifyContent:"center", margin:"0 auto 16px" }}>
            <CheckCircle size={30} color="#15803D" />
          </div>
          <h2 style={{ textAlign:"left", fontFamily:T.fontDisp, fontSize:"1.35rem", fontWeight:700, color:T.ink, margin:"0 0 8px" }}>
            Kamar berhasil ditambahkan!
          </h2>
          <p style={{ fontSize:".88rem", color:T.textSub, margin:0 }}>
            Mengalihkan ke daftar kamar…
          </p>
        </div>
      </Page>
    );
  }

  return (
    <Page>
      {/* Header */}
      <header style={{ marginBottom:28 }}>
        <Link to="/admin/kamar" className="tk-back">
          <ArrowLeft size={15} /> Kembali
        </Link>
        <p style={{ fontSize:".72rem", fontWeight:700, color:T.textSub, letterSpacing:".08em", marginBottom:6 }}>
          ADMIN PANEL
        </p>
        <h1 style={{ textAlign:"left", fontFamily:T.fontDisp, fontSize:"clamp(1.7rem,4vw,2.3rem)", fontWeight:700, color:T.ink, margin:0, lineHeight:1.15 }}>
          Tambah Kamar
        </h1>
        <p style={{ fontSize:".85rem", color:T.textSub, marginTop:6 }}>
          Isi informasi kamar untuk menambahkan ke sistem
        </p>
      </header>

      {/* Form */}
      <div className="tk-card" style={{ padding:"28px 26px" }}>
        <form onSubmit={handleSubmit} className="tk-input" style={{ display:"flex", flexDirection:"column", gap:18 }}>
          <Input
            label="Nomor Kamar"
            name="nomor"
            value={formData.nomor}
            onChange={handleChange}
            placeholder="Contoh: 101, A1, Kamar Utama"
            required
            fullWidth
          />

          <Input
            label="Harga Sewa (Rp/bulan)"
            type="number"
            name="harga"
            value={formData.harga}
            onChange={handleChange}
            placeholder="Contoh: 500000"
            required
            min="0"
            fullWidth
          />

          <div>
            <label style={{ display:"block", fontSize:".85rem", fontWeight:600, color:T.ink, marginBottom:6 }}>
              Fasilitas <span style={{ color:T.textSub, fontWeight:400 }}>(Opsional)</span>
            </label>
            <textarea
              name="fasilitas"
              value={formData.fasilitas}
              onChange={handleChange}
              rows={3}
              placeholder="Contoh: AC, Kasur, Lemari, WiFi, Kamar mandi pribadi"
              className="tk-textarea"
              style={{ width:"100%", padding:"10px 14px", resize:"none", fontSize:".88rem" }}
            />
          </div>

          {error && (
            <div style={{ background:"rgba(220,38,38,0.1)", border:"1.5px solid rgba(220,38,38,0.35)", color:"#DC2626", borderRadius:12, padding:"12px 16px", fontSize:".85rem", fontWeight:600 }}>
              {error}
            </div>
          )}

          <div style={{ display:"flex", gap:12, paddingTop:18, borderTop:"1px solid rgba(255,255,255,0.45)" }}>
            <Link to="/admin/kamar" className="tk-btn-sec" style={{ flex:1 }}>Batal</Link>
            <button type="submit" disabled={loading} className="tk-btn-primary" style={{ flex:1 }}>
              {loading ? "Menyimpan…" : "Tambah Kamar"}
            </button>
          </div>
        </form>
      </div>
    </Page>
  );
}
