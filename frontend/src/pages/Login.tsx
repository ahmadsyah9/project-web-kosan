import { Link } from "react-router-dom";
import { Eye, EyeOff, Mail } from "lucide-react";
import { useState } from "react";
import authServices from "../services/authServices";
import type { AppUser } from "../types/auth";
import { Button, Input } from "../components/UI";

interface LoginProps {
  onLogin: (user: AppUser) => void;
}

const T = {
  ink:       "#111111",
  paper:     "#FFFFFF",
  blush:     "#FFF6F9",
  blushDeep: "#FBEDF3",
  roseLine:  "#EFDAE6",
  pinkVivid: "#E8215A",
  textSub:   "#6E6672",
  fontUi:    '"Manrope", system-ui, sans-serif',
  fontDisp:  '"Playfair Display", Georgia, serif',
};

const css = `
  .login-input { width:100%; padding:10px 14px; border-radius:10px; border:1px solid ${T.roseLine}; background:#fff; font-size:.88rem; color:${T.ink}; font-family:${T.fontUi}; transition:border-color 160ms, box-shadow 160ms; }
  .login-input:focus { outline:none; border-color:${T.pinkVivid}; box-shadow:0 0 0 3px rgba(232,33,90,.12); }
  .login-input::placeholder { color:#a09aa0; }
  .btn-blk  { display:flex;align-items:center;justify-content:center;gap:8px;width:100%;padding:11px 20px;border-radius:10px;background:${T.ink};color:#fff;font-weight:700;font-size:.88rem;border:none;cursor:pointer;font-family:${T.fontUi}; }
  .btn-blk:hover { background:#2a2a2a;transform:translateY(-1px);box-shadow:0 4px 14px rgba(0,0,0,.2); }
  .btn-blk:disabled { opacity:.6;cursor:not-allowed;transform:none;box-shadow:none; }
  .btn-out  { display:flex;align-items:center;justify-content:center;gap:8px;width:100%;padding:11px 20px;border-radius:10px;background:transparent;color:${T.ink};font-weight:700;font-size:.88rem;border:1.5px solid ${T.roseLine};cursor:pointer;font-family:${T.fontUi};text-decoration:none; }
  .btn-out:hover { border-color:${T.pinkVivid};color:${T.pinkVivid}; }
`;

export default function Login({ onLogin }: LoginProps) {
  const [email,        setEmail]        = useState("");
  const [password,     setPassword]     = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error,        setError]        = useState("");
  const [loading,      setLoading]      = useState(false);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    if (!email.trim() || !password.trim()) { setError("Email dan password harus diisi"); return; }
    setLoading(true);
    try {
      const response = await authServices.login(email, password);
      const user = { id: response.user.id, email: response.user.email, role: response.user.role, nama: response.user.nama };
      authServices.saveToken(response.token, user);
      onLogin(user);
    } catch (err: any) {
      setError(err.response?.data?.message || "Email atau password salah");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={{ minHeight: "100vh", display: "flex", fontFamily: T.fontUi, backgroundColor: T.blush }}>
      <style>{css}</style>

      {/* Panel kiri dekoratif */}
      <div
        className="hidden md:flex"
        style={{ width: 400, flexShrink: 0, backgroundColor: T.ink, flexDirection: "column", justifyContent: "space-between", padding: "40px 44px" }}
      >
        <span style={{ fontFamily: T.fontDisp, fontWeight: 700, fontSize: "1.2rem" }}>
          <span style={{ color: "#fff" }}>Kosan</span>
          <span style={{ color: T.pinkVivid }}> H. Dadang</span>
        </span>
        <div>
          <blockquote style={{ fontFamily: T.fontDisp, fontStyle: "italic", fontSize: "1.5rem", color: "rgba(255,255,255,0.8)", lineHeight: 1.4, marginBottom: 16 }}>
            "Rumah kedua yang terasa seperti rumah pertama."
          </blockquote>
          <p style={{ fontSize: "0.8rem", color: "rgba(255,255,255,0.35)" }}>— Kosan H. Dadang, sejak 2018</p>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <div style={{ height: 4, width: 48, borderRadius: 99, backgroundColor: T.pinkVivid }} />
          <div style={{ height: 4, width: 24, borderRadius: 99, backgroundColor: "rgba(255,255,255,0.2)" }} />
          <div style={{ height: 4, width: 12, borderRadius: 99, backgroundColor: "rgba(255,255,255,0.1)" }} />
        </div>
      </div>

      {/* Form */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "40px 20px" }}>
        {/* Mobile logo */}
        <div className="md:hidden" style={{ marginBottom: 32, textAlign: "center" }}>
          <span style={{ fontFamily: T.fontDisp, fontWeight: 700, fontSize: "1.5rem" }}>
            <span style={{ color: T.ink }}>Kosan</span>
            <span style={{ color: T.pinkVivid }}> H. Dadang</span>
          </span>
        </div>

        <div style={{ width: "100%", maxWidth: 360 }}>
          <h2 style={{ fontFamily: T.fontDisp, fontSize: "2rem", fontWeight: 600, color: T.ink, marginBottom: 6 }}>Selamat datang</h2>
          <p style={{ fontSize: "0.88rem", color: T.textSub, marginBottom: 32 }}>Masuk ke akun Anda untuk melanjutkan.</p>

          <form onSubmit={submit} style={{ display: "flex", flexDirection: "column", gap: 18 }}>
            {/* Email */}
            <div>
              <label style={{ fontSize: "0.82rem", fontWeight: 700, color: T.ink, display: "block", marginBottom: 6 }}>Email</label>
              <div style={{ position: "relative" }}>
                <span style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", color: T.textSub }}>
                  <Mail size={16} />
                </span>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => { setEmail(e.target.value); setError(""); }}
                  placeholder="nama@email.com"
                  className="login-input"
                  style={{ paddingLeft: 38 }}
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label style={{ fontSize: "0.82rem", fontWeight: 700, color: T.ink, display: "block", marginBottom: 6 }}>Password</label>
              <div style={{ position: "relative" }}>
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => { setPassword(e.target.value); setError(""); }}
                  placeholder="Masukkan password"
                  className="login-input"
                  style={{ paddingRight: 42 }}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? "Sembunyikan" : "Tampilkan"}
                  style={{ position: "absolute", right: 12, top: "50%", transform: "translateY(-50%)", color: T.textSub, background: "none", border: "none", cursor: "pointer", display: "flex" }}
                >
                  {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
            </div>

            {error && (
              <div style={{ padding: "10px 14px", borderRadius: 10, backgroundColor: "#FFF1F2", border: "1px solid #FECDD3" }}>
                <p style={{ fontSize: "0.82rem", fontWeight: 600, color: "#BE123C" }}>{error}</p>
              </div>
            )}

            <button type="submit" className="btn-blk" disabled={loading}>
              {loading ? "Memproses…" : "Masuk"}
            </button>

            <div style={{ display: "flex", alignItems: "center", gap: 12, fontSize: "0.75rem", color: T.textSub }}>
              <div style={{ flex: 1, borderTop: `1px solid ${T.roseLine}` }} />
              atau
              <div style={{ flex: 1, borderTop: `1px solid ${T.roseLine}` }} />
            </div>

            <Link to="/register" className="btn-out">Daftar Akun Baru</Link>
          </form>

          <div style={{ textAlign: "center", marginTop: 28 }}>
            <Link to="/" style={{ fontSize: "0.78rem", fontWeight: 500, color: T.textSub }}>← Kembali ke beranda</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
