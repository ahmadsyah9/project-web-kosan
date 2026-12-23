import { Link, useNavigate } from "react-router-dom";
import { Eye, EyeOff, Mail } from "lucide-react";
import { useState } from "react";
import authServices from "../services/authServices";
import type { AppUser } from "../types/auth";

interface RegisterProps {
  onRegistered: (user: AppUser) => void;
}

const colors = {
  pink_primary: "#E88BA8",
  pink_soft: "#F8C8D8",
  pink_light: "#FFF1F5",
  pink_accent: "#D96B91",
  text_primary: "#29232A",
  text_secondary: "#77717A",
};

const css = `
  .lg-glass {
    background: linear-gradient(135deg, rgba(255,255,255,.22), rgba(255,255,255,.02) 55%, rgba(255,255,255,.12));
    -webkit-backdrop-filter: blur(4px) saturate(180%);
    backdrop-filter: blur(4px) saturate(180%);
    border: 1px solid rgba(255,255,255,.7);
    box-shadow: 0 10px 30px rgba(217,107,145,.18), inset 0 1px 1px rgba(255,255,255,.95);
  }
  .lg-field {
    background: rgba(255,255,255,.25);
    border: 1px solid rgba(255,255,255,.85);
    border-radius: 16px;
    box-shadow: 0 6px 20px rgba(217,107,145,.14), inset 0 1px 1px rgba(255,255,255,.95);
  }
  .lg-field:focus { outline: 2px solid #E88BA8; outline-offset: 1px; }
  .lg-btn { background: #E88BA8; transition: background .2s; }
  .lg-btn:hover:not(:disabled) { background: #D96B91; }
  .lg-btn:disabled { background: #ccc; }
`;

const fields = [
  { name: "nama", label: "Nama Lengkap", type: "text", placeholder: "Nama sesuai identitas" },
  { name: "email", label: "Email", type: "email", placeholder: "nama@email.com" },
  { name: "password", label: "Password", type: "password", placeholder: "Minimal 6 karakter" },
  { name: "confirm", label: "Ulangi Password", type: "password", placeholder: "Ulangi password" },
] as const;

export default function Register({ onRegistered }: RegisterProps) {
  const navigate = useNavigate();
  const [form, setForm] = useState({ nama: "", email: "", password: "", confirm: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  function update(field: string, value: string) {
    setForm((current) => ({ ...current, [field]: value }));
    setError("");
  }

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!form.nama.trim()) return setError("Nama harus diisi");
    if (!form.email.includes("@")) return setError("Email tidak valid");
    if (form.password.length < 6) return setError("Password minimal 6 karakter");
    if (form.password !== form.confirm) return setError("Password tidak cocok");

    setLoading(true);
    setError("");

    try {
      const response = await authServices.register(form.nama, form.email, form.password);
      const user = {
        id: response.user.id,
        email: response.user.email,
        role: response.user.role,
        nama: response.user.nama,
      };
      authServices.saveToken(response.token, user);
      onRegistered(user);
      navigate("/profil/edit", { replace: true });
    } catch (err: any) {
      console.error("Registration error:", err);
      setError(err.response?.data?.message || "Registrasi gagal. Silakan coba lagi.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      className="relative isolate overflow-hidden min-h-screen flex items-center justify-center px-4 py-8"
      style={{ backgroundColor: colors.pink_light }}
    >
      <style>{css}</style>
      <div aria-hidden="true" className="absolute inset-0 -z-10 pointer-events-none">
        <div className="absolute w-96 h-96 -top-24 -right-24 rounded-full blur-2xl" style={{ backgroundColor: colors.pink_primary }} />
        <div className="absolute w-96 h-96 -bottom-24 -left-24 rounded-full blur-2xl" style={{ backgroundColor: colors.pink_soft }} />
        <div className="absolute w-56 h-56 top-1/2 left-1/4 rounded-full blur-2xl opacity-50" style={{ backgroundColor: colors.pink_accent }} />
      </div>

      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <div className="lg-glass inline-flex items-center justify-center w-16 h-16 rounded-full mb-4">
            <span className="text-2xl font-bold" style={{ color: colors.pink_primary }}>KD</span>
          </div>
          <h1 className="text-3xl font-bold" style={{ color: colors.text_primary }}>Daftar Akun</h1>
          <p className="mt-2 text-sm" style={{ color: colors.text_secondary }}>Mulai kelola sewa kamar Anda</p>
        </div>

        <form onSubmit={submit} className="lg-glass space-y-5 rounded-3xl p-6">
          {fields.map(({ name, label, type, placeholder }) => (
            <div key={name}>
              <label htmlFor={name} className="block text-sm font-medium mb-2" style={{ color: colors.text_primary }}>
                {label}
              </label>
              <div className="relative">
                {name === "email" && (
                  <Mail size={20} className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none z-10" style={{ color: colors.text_secondary }} />
                )}
                <input
                  id={name}
                  type={type === "password" && showPassword ? "text" : type}
                  value={form[name]}
                  onChange={(e) => update(name, e.target.value)}
                  placeholder={placeholder}
                  className={`lg-field w-full py-2.5 ${name === "email" ? "pl-10" : "pl-4"} ${name === "password" ? "pr-11" : "pr-4"}`}
                  style={{ color: colors.text_primary }}
                />
                {name === "password" && (
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? "Sembunyikan password" : "Tampilkan password"}
                    className="absolute right-3 top-1/2 -translate-y-1/2"
                    style={{ color: colors.text_secondary }}
                  >
                    {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                  </button>
                )}
              </div>
            </div>
          ))}

          {error && (
            <div className="p-3 rounded-2xl" style={{ backgroundColor: colors.pink_soft }}>
              <p className="text-sm" style={{ color: colors.text_primary }}>{error}</p>
            </div>
          )}

          <button type="submit" disabled={loading} className="lg-btn w-full py-2.5 text-white font-semibold rounded-2xl">
            {loading ? "Mendaftar..." : "Daftar Sekarang"}
          </button>
        </form>

        <p className="text-center mt-8 text-sm" style={{ color: colors.text_secondary }}>
          Sudah punya akun?{" "}
          <Link to="/login" className="font-semibold hover:underline" style={{ color: colors.pink_primary }}>
            Masuk di sini
          </Link>
        </p>
      </div>
    </div>
  );
}