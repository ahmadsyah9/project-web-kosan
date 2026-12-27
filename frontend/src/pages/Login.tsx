import { Link } from "react-router-dom";
import { Eye, EyeOff, Mail, Lock } from "lucide-react";
import { useState } from "react";
import authServices from "../services/authServices";
import type { AppUser } from "../types/auth";

const css = `
  html, body, #root { background-color: #ff7eb6; }
  .ln-panel { background:rgba(255,255,255,0.1); backdrop-filter:blur(28px) saturate(200%); -webkit-backdrop-filter:blur(28px) saturate(200%); border-right:1px solid rgba(255,255,255,0.35); }
  .ln-form-wrap { background:rgba(255,255,255,0.55); backdrop-filter:blur(28px) saturate(200%); -webkit-backdrop-filter:blur(28px) saturate(200%); border-radius:28px; border:1px solid rgba(255,255,255,0.5); box-shadow:0 20px 60px rgba(180,60,100,0.18),inset 0 1px 0 rgba(60,10,40,0.5); }
  .ln-input { width:100%;padding:11px 14px;border-radius:12px;border:1px solid rgba(255,255,255,0.5);background:rgba(255,255,255,0.55);backdrop-filter:blur(10px);font-size:.88rem;color:rgba(35,18,28,0.82);font-family:"Manrope",system-ui,sans-serif;transition:border-color 160ms,box-shadow 160ms;box-shadow:inset 0 1px 2px rgba(255,255,255,0.4); }
  .ln-input:focus { outline:none;border-color:rgba(20,5,30,0.88);box-shadow:0 0 0 3px rgba(255,255,255,0.12),inset 0 1px 2px rgba(255,255,255,0.4); }
  .ln-input::placeholder { color:rgba(55,45,50,0.58); }
  .ln-input:-webkit-autofill,
  .ln-input:-webkit-autofill:hover,
  .ln-input:-webkit-autofill:focus {
    -webkit-text-fill-color: rgba(35,18,28,0.82);
    caret-color: rgba(35,18,28,0.82);
    -webkit-box-shadow: 0 0 0 1000px rgba(255,255,255,0.55) inset;
  }
  .ln-input::-webkit-credentials-auto-fill-button,
  .ln-input::-webkit-strong-password-auto-fill-button,
  .ln-input::-ms-reveal {
    visibility: hidden;
  }
  .ln-icon { position:absolute; left:12px; top:50%; transform:translateY(-50%); z-index:2; color:rgba(20,5,30,0.82); pointer-events:none; display:flex; align-items:center; }
  .ln-eye { z-index:2; color:rgba(20,5,30,0.82) !important; }
  .ln-btn { display:flex;align-items:center;justify-content:center;gap:8px;width:100%;padding:12px 20px;border-radius:11px;background:rgba(20,5,15,0.78);color:#fff;font-weight:700;font-size:.88rem;border:1px solid rgba(255,255,255,0.2);cursor:pointer;font-family:"Manrope",system-ui,sans-serif;backdrop-filter:blur(12px);transition:background 160ms,transform 160ms; }
  .ln-btn:hover { background:rgba(40,10,25,0.9);transform:translateY(-1px);box-shadow:0 4px 14px rgba(0,0,0,0.25); }
  .ln-btn:disabled { opacity:.6;cursor:not-allowed;transform:none; }
  .ln-err { padding:10px 14px;border-radius:11px;background:rgba(220,38,38,0.15);border:1px solid rgba(220,38,38,0.3);backdrop-filter:blur(8px); }
`;

const ink    = "rgba(20,5,30,0.9)";
const inkSub = "rgba(60,10,40,0.65)";
const fontD  = '"Poppins", system-ui, sans-serif';
const fontU  = '"Poppins", system-ui, sans-serif';

interface LoginProps { onLogin: (user: AppUser) => void; }

export default function Login({ onLogin }: LoginProps) {
  const [email,       setEmail]       = useState("");
  const [password,    setPassword]    = useState("");
  const [showPwd,     setShowPwd]     = useState(false);
  const [loading,     setLoading]     = useState(false);
  const [error,       setError]       = useState("");

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!email || !password) return setError("Email dan password harus diisi.");
    setLoading(true); setError("");
    try {
      const res = await authServices.login(email, password);
      const user: AppUser = { id: res.user.id, email: res.user.email, role: res.user.role, nama: res.user.nama };
      authServices.saveToken(res.token, user);
      onLogin(user);
    } catch (err: any) {
      setError(err.response?.data?.message || "Login gagal. Periksa email dan password Anda.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={{ minHeight: "100vh", display: "flex", fontFamily: fontU }}>
      <style>{css}</style>

      {/* Panel kiri – liquid glass */}
      <div className="ln-panel hidden md:flex" style={{ width: 420, flexShrink: 0, flexDirection: "column", justifyContent: "space-between", padding: "44px 48px" }}>
        <span style={{ fontFamily: fontD, fontWeight: 700, fontSize: "1.2rem", color: ink }}>
          Kosan<span style={{ color: "rgba(20,5,30,0.9)" }}> H. Dadang</span>
        </span>
        <div>
          <blockquote style={{ fontFamily: fontD, fontStyle: "italic", fontSize: "1.5rem", color: ink, lineHeight: 1.4, marginBottom: 16, opacity: 0.85 }}>
            "Rumah kedua yang nyaman, dikelola dengan mudah."
          </blockquote>
          <p style={{ fontSize: "0.8rem", color: inkSub }}>— Penghuni Kosan H. Dadang</p>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <div style={{ height: 4, width: 48, borderRadius: 99, background: "rgba(255,255,255,0.25)" }} />
          <div style={{ height: 4, width: 24, borderRadius: 99, background: "rgba(255,255,255,0.55)" }} />
          <div style={{ height: 4, width: 12, borderRadius: 99, background: "rgba(255,255,255,0.15)" }} />
        </div>
      </div>

      {/* Form */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "40px 20px" }}>
        <div className="md:hidden" style={{ marginBottom: 32, textAlign: "center" }}>
          <span style={{ fontFamily: fontD, fontWeight: 700, fontSize: "1.5rem", color: ink }}>
            Kosan<span style={{ color: "rgba(20,5,30,0.9)" }}> H. Dadang</span>
          </span>
        </div>

        <div className="ln-form-wrap" style={{ width: "100%", maxWidth: 400, padding: "36px 32px" }}>
          <h2 style={{ textAlign:"left", fontFamily: fontD, fontSize: "2rem", fontWeight: 600, color: ink, marginBottom: 6 }}>Selamat Datang</h2>
          <p style={{ fontSize: "0.88rem", color: inkSub, marginBottom: 28 }}>Masuk ke akun Anda untuk melanjutkan.</p>

          <form onSubmit={submit} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <div>
              <label style={{ fontSize: "0.82rem", fontWeight: 700, color: ink, display: "block", marginBottom: 6 }}>Email</label>
              <div style={{ position: "relative" }}>
                <span className="ln-icon"><Mail size={16} strokeWidth={1.9} /></span>
                <input type="email" value={email} onChange={(e) => { setEmail(e.target.value); setError(""); }} placeholder="nama@email.com" className="ln-input" style={{ paddingLeft: 38, color: ink,}} />
              </div>
            </div>
            <div>
              <label style={{ fontSize: "0.82rem", fontWeight: 700, color: ink, display: "block", marginBottom: 6 }}>Password</label>
              <div style={{ position: "relative" }}>
                <span className="ln-icon"><Lock size={16} strokeWidth={1.9} /></span>
                <input type={showPwd ? "text" : "password"} value={password} onChange={(e) => { setPassword(e.target.value); setError(""); }} placeholder="Kata sandi Anda" className="ln-input" style={{ paddingLeft: 38, paddingRight: 42 }} />
                <button type="button" onClick={() => setShowPwd(!showPwd)} aria-label={showPwd ? "Sembunyikan" : "Tampilkan"}
                  className="ln-eye"
                  style={{ position: "absolute", right: 12, top: "50%", transform: "translateY(-50%)", background: "none", border: "none", cursor: "pointer", display: "flex" }}>
                  {showPwd ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
            </div>

            {error && (
              <div className="ln-err"><p style={{ fontSize: "0.82rem", fontWeight: 600, color: "#DC2626" }}>{error}</p></div>
            )}

            <button type="submit" className="ln-btn" disabled={loading} style={{ marginTop: 4 }}>
              {loading ? "Masuk…" : "Masuk"}
            </button>
          </form>

          <p style={{ textAlign: "center", marginTop: 22, fontSize: "0.82rem", color: inkSub }}>
            Belum punya akun?{" "}
            <Link to="/register" style={{ color: "rgba(20,5,30,0.9)", fontWeight: 700 }}>Daftar sekarang</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
