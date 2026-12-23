import { Link } from "react-router-dom";
import { Eye, EyeOff, Mail } from "lucide-react";
import { useState } from "react";
import authServices from "../services/authServices";
import type { AppUser } from "../types/auth";
import { Button, Input, Card } from "../components/UI";

interface LoginProps {
  onLogin: (user: AppUser) => void;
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

export default function Login({ onLogin }: LoginProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      if (!email.trim() || !password.trim()) {
        setError("Email dan password harus diisi");
        setLoading(false);
        return;
      }

      const response = await authServices.login(email, password);
      authServices.saveToken(response.token, {
        id: response.user.id,
        email: response.user.email,
        role: response.user.role,
        nama: response.user.nama,
      });

      onLogin({
        id: response.user.id,
        email: response.user.email,
        role: response.user.role,
        nama: response.user.nama,
      });
    } catch (err: any) {
      console.error("Login error:", err);
      setError(err.response?.data?.message || "Email atau password salah");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex flex-col" style={{ backgroundColor: colors.pink_light }}>
      {/* Main Content */}
      <div className="flex-1 flex items-center justify-center px-4 py-8">
        <div className="w-full max-w-sm">
          {/* Logo & Title */}
          <div className="text-center mb-10">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full mb-4" style={{ backgroundColor: colors.pink_soft }}>
              <span className="text-2xl font-bold" style={{ color: colors.pink_primary }}>KD</span>
            </div>
            <h1 className="text-3xl font-bold" style={{ color: colors.text_primary }}>
              Kosan H. Dadang
            </h1>
            <p className="mt-2 text-sm" style={{ color: colors.text_secondary }}>
              Kelola sewa dan kamar Anda
            </p>
          </div>

          {/* Form Card */}
          <Card variant="default" padding="lg">
            <form onSubmit={submit} className="space-y-5">
              {/* Email Input */}
              <Input
                label="Email"
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setError("");
                }}
                placeholder="nama@email.com"
                icon={<Mail size={18} />}
                fullWidth
              />

              {/* Password Input */}
              <div>
                <label className="text-sm font-semibold block mb-2" style={{ color: colors.text_primary }}>
                  Password <span style={{ color: '#EF4444' }}>*</span>
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      setError("");
                    }}
                    placeholder="Masukkan password"
                    className="w-full px-3 py-2 text-base outline-none rounded-lg"
                    style={{
                      border: `2px solid ${colors.border_soft}`,
                      backgroundColor: 'white',
                      color: colors.text_primary,
                      fontFamily: 'inherit',
                    }}
                    onFocus={(e) => {
                      e.currentTarget.style.borderColor = colors.pink_primary;
                      e.currentTarget.style.boxShadow = `0 0 0 3px rgba(232, 139, 168, 0.1)`;
                    }}
                    onBlur={(e) => {
                      e.currentTarget.style.borderColor = colors.border_soft;
                      e.currentTarget.style.boxShadow = 'none';
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 transition"
                    style={{ color: colors.text_secondary }}
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              {/* Error Alert */}
              {error && (
                <div className="p-3 rounded-lg" style={{ backgroundColor: '#FEE2E2', border: '1px solid #FECACA' }}>
                  <p className="text-sm font-medium" style={{ color: '#DC2626' }}>
                    {error}
                  </p>
                </div>
              )}

              {/* Login Button */}
              <Button
                type="submit"
                variant="primary"
                size="md"
                fullWidth
                loading={loading}
              >
                {loading ? "Memproses..." : "Masuk"}
              </Button>

              {/* Divider */}
              <div className="relative my-6">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full" style={{ borderTop: `1px solid ${colors.border_soft}` }}></div>
                </div>
                <div className="relative flex justify-center text-sm">
                  <span className="px-2" style={{ backgroundColor: 'white', color: colors.text_secondary }}>
                    atau
                  </span>
                </div>
              </div>

              {/* Register Link */}
              <Link to="/register">
                <Button variant="outline" size="md" fullWidth>
                  Daftar Akun Baru
                </Button>
              </Link>
            </form>
          </Card>

          {/* Footer Link */}
          <div className="text-center mt-8">
            <Link to="/" className="text-sm font-medium transition" style={{ color: colors.text_secondary }}>
              ← Kembali ke beranda
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
