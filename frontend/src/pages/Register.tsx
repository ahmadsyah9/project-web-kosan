import { Link, useNavigate } from "react-router-dom";
import { Eye, EyeOff, Mail } from "lucide-react";
import { useState } from "react";
import authServices from "../services/authServices";
import type { AppUser } from "../types/auth";
import { Button, Input } from "../components/UI";

interface RegisterProps {
  onRegistered: (user: AppUser) => void;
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

export default function Register({ onRegistered }: RegisterProps) {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    nama: "",
    email: "",
    password: "",
    confirm: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  function update(field: string, value: string) {
    setForm((current) => ({ ...current, [field]: value }));
    setError("");
  }

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!form.nama.trim()) {
      setError("Nama harus diisi");
      return;
    }
    if (!form.email.includes("@")) {
      setError("Email tidak valid");
      return;
    }
    if (form.password.length < 6) {
      setError("Password minimal 6 karakter");
      return;
    }
    if (form.password !== form.confirm) {
      setError("Password tidak cocok");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const response = await authServices.register(form.nama, form.email, form.password);
      authServices.saveToken(response.token, {
        id: response.user.id,
        email: response.user.email,
        role: response.user.role,
        nama: response.user.nama,
      });

      onRegistered({
        id: response.user.id,
        email: response.user.email,
        role: response.user.role,
        nama: response.user.nama,
      });

      navigate("/profil/edit", { replace: true });
    } catch (err: any) {
      console.error("Registration error:", err);
      setError(err.response?.data?.message || "Registrasi gagal. Silakan coba lagi.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex flex-col" style={{ backgroundColor: colors.pink_light }}>
      {/* Header */}
      <div className="flex-1 flex items-center justify-center px-4 py-8">
        <div className="w-full max-w-sm">
          {/* Logo & Title */}
          <div className="text-center mb-10">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full mb-4" style={{ backgroundColor: colors.pink_soft }}>
              <span className="text-2xl font-bold" style={{ color: colors.pink_primary }}>KD</span>
            </div>
            <h1 className="text-3xl font-bold" style={{ color: colors.text_primary }}>Daftar Akun</h1>
            <p className="mt-2 text-sm" style={{ color: colors.text_secondary }}>Mulai kelola sewa kamar Anda</p>
          </div>

          {/* Form Card */}
          <form onSubmit={submit} className="space-y-5 bg-white rounded-2xl p-6 shadow-sm" style={{ borderTop: `4px solid ${colors.pink_primary}` }}>
            {/* Nama Input */}
            <div>
              <label className="block text-sm font-medium mb-2" style={{ color: colors.text_primary }}>
                Nama Lengkap
              </label>
              <input
                type="text"
                value={form.nama}
                onChange={(e) => update("nama", e.target.value)}
                placeholder="Nama sesuai identitas"
                className="w-full px-4 py-2.5 rounded-lg focus:outline-none focus:ring-2 transition bg-white hover:bg-white"
                style={{
                  border: `2px solid ${colors.border_soft}`,
                  color: colors.text_primary,
                }}
                onFocus={(e) => e.target.style.borderColor = colors.pink_primary}
                onBlur={(e) => e.target.style.borderColor = colors.border_soft}
              />
            </div>

            {/* Email Input */}
            <div>
              <label className="block text-sm font-medium mb-2" style={{ color: colors.text_primary }}>
                Email
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-3.5" style={{ color: colors.text_secondary }} size={20} />
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => update("email", e.target.value)}
                  placeholder="nama@email.com"
                  className="w-full pl-10 pr-4 py-2.5 rounded-lg focus:outline-none focus:ring-2 transition bg-white hover:bg-white"
                  style={{
                    border: `2px solid ${colors.border_soft}`,
                    color: colors.text_primary,
                  }}
                  onFocus={(e) => e.target.style.borderColor = colors.pink_primary}
                  onBlur={(e) => e.target.style.borderColor = colors.border_soft}
                />
              </div>
            </div>

            {/* Password Input */}
            <div>
              <label className="block text-sm font-medium mb-2" style={{ color: colors.text_primary }}>
                Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  value={form.password}
                  onChange={(e) => update("password", e.target.value)}
                  placeholder="Minimal 6 karakter"
                  className="w-full px-4 py-2.5 rounded-lg focus:outline-none focus:ring-2 transition bg-white hover:bg-white"
                  style={{
                    border: `2px solid ${colors.border_soft}`,
                    color: colors.text_primary,
                  }}
                  onFocus={(e) => e.target.style.borderColor = colors.pink_primary}
                  onBlur={(e) => e.target.style.borderColor = colors.border_soft}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-3 transition"
                  style={{ color: colors.text_secondary }}
                  onMouseEnter={(e) => e.currentTarget.style.color = colors.text_primary}
                  onMouseLeave={(e) => e.currentTarget.style.color = colors.text_secondary}
                >
                  {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>
            </div>

            {/* Confirm Password Input */}
            <div>
              <label className="block text-sm font-medium mb-2" style={{ color: colors.text_primary }}>
                Ulangi Password
              </label>
              <input
                type={showPassword ? "text" : "password"}
                value={form.confirm}
                onChange={(e) => update("confirm", e.target.value)}
                placeholder="Ulangi password"
                className="w-full px-4 py-2.5 rounded-lg focus:outline-none focus:ring-2 transition bg-white hover:bg-white"
                style={{
                  border: `2px solid ${colors.border_soft}`,
                  color: colors.text_primary,
                }}
                onFocus={(e) => e.target.style.borderColor = colors.pink_primary}
                onBlur={(e) => e.target.style.borderColor = colors.border_soft}
              />
            </div>

            {/* Error Alert */}
            {error && (
              <div className="p-3 rounded-lg" style={{ backgroundColor: colors.pink_soft, border: `2px solid ${colors.border_soft}` }}>
                <p className="text-sm" style={{ color: colors.pink_primary }}>{error}</p>
              </div>
            )}

            {/* Register Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 text-white font-semibold rounded-lg transition duration-200"
              style={{
                backgroundColor: loading ? '#ccc' : colors.pink_primary,
              }}
              onMouseEnter={(e) => !loading && (e.currentTarget.style.backgroundColor = colors.pink_accent)}
              onMouseLeave={(e) => !loading && (e.currentTarget.style.backgroundColor = colors.pink_primary)}
            >
              {loading ? "Mendaftar..." : "Daftar Sekarang"}
            </button>
          </form>

          {/* Login Link */}
          <div className="text-center mt-8">
            <p className="text-sm" style={{ color: colors.text_secondary }}>
              Sudah punya akun?{" "}
              <Link to="/login" className="font-semibold transition" style={{ color: colors.pink_primary }} onMouseEnter={(e) => e.currentTarget.style.color = colors.pink_accent} onMouseLeave={(e) => e.currentTarget.style.color = colors.pink_primary}>
                Masuk di sini
              </Link>
            </p>
          </div>
        </div>
      </div>

      {/* Decorative Bottom */}
      <div className="h-16" style={{ background: `linear-gradient(to right, ${colors.pink_soft} 0%, transparent 50%, ${colors.pink_soft} 100%)` }}></div>
    </div>
  );
}
