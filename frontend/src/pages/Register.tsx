import { Link, useNavigate } from "react-router-dom";
import { Eye, EyeOff, Mail } from "lucide-react";
import { useState } from "react";
import authServices from "../services/authServices";
import type { AppUser } from "../types/auth";

interface RegisterProps {
  onRegistered: (user: AppUser) => void;
}

const T = {
  ink:       "rgba(20,5,30,0.9)",
  paper:     "#FFFFFF",
  blush:     "rgba(255,255,255,0.1)",
  blushDeep: "rgba(255,255,255,0.1)",
  roseLine:  "rgba(255,255,255,0.55)",
  pinkVivid: "rgba(20,5,30,0.9)",
  pinkDeep:  "rgba(20,5,30,0.9)",
  textSub:   "rgba(60,10,40,0.65)",
  fontUi:    '"Poppins", system-ui, sans-serif',
  fontDisp:  '"Poppins", system-ui, sans-serif',
};

const css = `
  html, body, #root { background-color: #ff7eb6; }
  .reg-panel { background:rgba(255,255,255,0.1); backdrop-filter:blur(28px) saturate(200%); -webkit-backdrop-filter:blur(28px) saturate(200%); border-right:1px solid rgba(255,255,255,0.35); }
  .reg-form-wrap { background:rgba(255,255,255,0.55); backdrop-filter:blur(28px) saturate(200%); -webkit-backdrop-filter:blur(28px) saturate(200%); border-radius:28px; border:1px solid rgba(255,255,255,0.5); box-shadow:0 20px 60px rgba(180,60,100,0.18),inset 0 1px 0 rgba(60,10,40,0.5); }
  .reg-input { width:100%; padding:10px 14px; border-radius:12px; border:1px solid rgba(255,255,255,0.5); background:rgba(255,255,255,0.55); backdrop-filter:blur(10px); font-size:.88rem; color:rgba(35,18,28,0.82); font-family:${T.fontUi}; box-shadow:inset 0 1px 2px rgba(255,255,255,0.4); transition:border-color 160ms, box-shadow 160ms; }
  .reg-input:focus { outline:none; border-color:rgba(20,5,30,0.88); box-shadow:0 0 0 3px rgba(255,255,255,0.12),inset 0 1px 2px rgba(255,255,255,0.4); }
  .reg-input::placeholder { color:rgba(55,45,50,0.58); }
  .reg-input:-webkit-autofill,
  .reg-input:-webkit-autofill:hover,
  .reg-input:-webkit-autofill:focus {
    -webkit-text-fill-color: rgba(35,18,28,0.82);
    caret-color: rgba(35,18,28,0.82);
    -webkit-box-shadow: 0 0 0 1000px rgba(255,255,255,0.55) inset;
  }
  .reg-input::-webkit-credentials-auto-fill-button,
  .reg-input::-webkit-strong-password-auto-fill-button,
  .reg-input::-ms-reveal {
    visibility: hidden;
  }
  .reg-err { padding:10px 14px; border-radius:11px; background:rgba(220,38,38,0.15); border:1px solid rgba(220,38,38,0.3); backdrop-filter:blur(8px); }
  .reg-btn-blk { display:flex;align-items:center;justify-content:center;gap:8px;width:100%;padding:12px 20px;border-radius:11px;background:rgba(20,5,15,0.78);color:#fff;font-weight:700;font-size:.88rem;border:1px solid rgba(255,255,255,0.2);cursor:pointer;font-family:${T.fontUi};backdrop-filter:blur(12px);transition:background 160ms, transform 160ms; }
  .reg-btn-blk:hover { background:rgba(40,10,25,0.9); transform:translateY(-1px); box-shadow:0 4px 14px rgba(0,0,0,0.25); }
  .reg-btn-blk:disabled { opacity:.6;cursor:not-allowed;transform:none; }
`;

const fields = [
  { name: "nama",    label: "Nama Lengkap", type: "text",     placeholder: "Nama sesuai identitas",   hasIcon: false },
  { name: "email",   label: "Email",        type: "email",    placeholder: "nama@email.com",          hasIcon: true  },
  { name: "password",label: "Password",     type: "password", placeholder: "Minimal 6 karakter",      hasIcon: false, hasToggle: true },
  { name: "confirm", label: "Ulangi Password", type: "password", placeholder: "Ulangi password",      hasIcon: false },
] as const;

export default function Register({ onRegistered }: RegisterProps) {
  const navigate = useNavigate();
  const [form, setForm]               = useState({ nama: "", email: "", password: "", confirm: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading]         = useState(false);
  const [error, setError]             = useState("");

  function update(field: string, value: string) {
    setForm((c) => ({ ...c, [field]: value }));
    setError("");
  }

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!form.nama.trim())                return setError("Nama harus diisi");
    if (!form.email.includes("@"))        return setError("Email tidak valid");
    if (form.password.length < 6)         return setError("Password minimal 6 karakter");
    if (form.password !== form.confirm)   return setError("Password tidak cocok");

    setLoading(true);
    setError("");
    try {
      const response = await authServices.register(form.nama, form.email, form.password);
      const user = { id: response.user.id, email: response.user.email, role: response.user.role, nama: response.user.nama };
      authServices.saveToken(response.token, user);
      onRegistered(user);
      navigate("/profil/edit", { replace: true });
    } catch (err: any) {
      setError(err.response?.data?.message || "Registrasi gagal. Silakan coba lagi.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={{ minHeight: "100vh", display: "flex", fontFamily: T.fontUi }}>
      <style>{css}</style>

      {/* Panel kiri – liquid glass */}
      <div
        className="reg-panel hidden md:flex"
        style={{ width: 400, flexShrink: 0, flexDirection: "column", justifyContent: "space-between", padding: "40px 44px" }}
      >
        <span style={{ fontFamily: T.fontDisp, fontWeight: 700, fontSize: "1.2rem", color: "rgba(20,5,30,0.9)" }}>
          Kosan<span style={{ color: "rgba(20,5,30,0.9)" }}> H. Dadang</span>
        </span>
        <div>
          <blockquote style={{ fontFamily: T.fontDisp, fontStyle: "italic", fontSize: "1.5rem", color: "rgba(20,5,30,0.9)", lineHeight: 1.4, marginBottom: 16 }}>
            "Daftarkan diri Anda dan mulai kelola sewa kamar dengan mudah."
          </blockquote>
          <p style={{ fontSize: "0.8rem", color: "rgba(60,10,40,0.65)" }}>— Kosan H. Dadang</p>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <div style={{ height: 4, width: 48, borderRadius: 99, backgroundColor: "rgba(255,255,255,0.25)" }} />
          <div style={{ height: 4, width: 24, borderRadius: 99, backgroundColor: "rgba(255,255,255,0.55)" }} />
          <div style={{ height: 4, width: 12, borderRadius: 99, backgroundColor: "rgba(255,255,255,0.15)" }} />
        </div>
      </div>

      {/* Form */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "40px 20px" }}>
        <div className="md:hidden" style={{ marginBottom: 32, textAlign: "center" }}>
          <span style={{ fontFamily: T.fontDisp, fontWeight: 700, fontSize: "1.5rem", color: "rgba(20,5,30,0.9)" }}>
            Kosan<span style={{ color: "rgba(20,5,30,0.9)" }}> H. Dadang</span>
          </span>
        </div>

        <div className="reg-form-wrap" style={{ width: "100%", maxWidth: 400, padding: "36px 32px" }}>
          <h2 style={{ textAlign:"left", fontFamily: T.fontDisp, fontSize: "2rem", fontWeight: 600, color: "rgba(20,5,30,0.9)", marginBottom: 6 }}>Buat Akun</h2>
          <p style={{ fontSize: "0.88rem", color: "rgba(60,10,40,0.65)", marginBottom: 28 }}>Isi data di bawah untuk mendaftar.</p>

          <form onSubmit={submit} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            {fields.map(({ name, label, type, placeholder, hasIcon, hasToggle }) => (
              <div key={name}>
                <label style={{ fontSize: "0.82rem", fontWeight: 700, color: "rgba(20,5,30,0.9)", display: "block", marginBottom: 6 }}>{label}</label>
                <div style={{ position: "relative" }}>
                  {hasIcon && (
                    <span style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", color: "rgba(35,18,28,0.82)", pointerEvents: "none" }}>
                      <Mail size={16} />
                    </span>
                  )}
                  <input
                    id={name}
                    type={type === "password" && showPassword ? "text" : type}
                    value={form[name]}
                    onChange={(e) => update(name, e.target.value)}
                    placeholder={placeholder}
                    className="reg-input"
                    style={{ paddingLeft: hasIcon ? 38 : 14, paddingRight: hasToggle ? 42 : 14 }}
                  />
                  {hasToggle && (
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      aria-label={showPassword ? "Sembunyikan" : "Tampilkan"}
                      style={{ position: "absolute", right: 12, top: "50%", transform: "translateY(-50%)", color: "rgba(35,18,28,0.82)", background: "none", border: "none", cursor: "pointer", display: "flex" }}
                    >
                      {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                    </button>
                  )}
                </div>
              </div>
            ))}

            {error && (
              <div className="reg-err">
                <p style={{ fontSize: "0.82rem", fontWeight: 600, color: "#DC2626" }}>{error}</p>
              </div>
            )}

            <button type="submit" className="reg-btn-blk" disabled={loading} style={{ marginTop: 4 }}>
              {loading ? "Mendaftar…" : "Daftar Sekarang"}
            </button>
          </form>

          <p style={{ textAlign: "center", marginTop: 24, fontSize: "0.82rem", color: T.textSub }}>
            Sudah punya akun?{" "}
            <Link to="/login" style={{ color: T.pinkVivid, fontWeight: 700 }}>Masuk di sini</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
