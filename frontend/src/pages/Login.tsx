import { Link, useNavigate } from "react-router-dom";
import { Eye, EyeOff, Mail } from "lucide-react";
import { useState } from "react";
import authServices from "../services/authServices";
import type { AppUser } from "../types/auth";

interface LoginProps {
  onLogin: (user: AppUser) => void;
}

export default function Login({ onLogin }: LoginProps) {
  const navigate = useNavigate();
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
    <div className="min-h-screen bg-gradient-to-b from-white to-pink-50 flex flex-col">
      {/* Header */}
      <div className="flex-1 flex items-center justify-center px-4 py-8">
        <div className="w-full max-w-sm">
          {/* Logo & Title */}
          <div className="text-center mb-10">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-pink-100 mb-4">
              <span className="text-2xl font-bold text-pink-600">KD</span>
            </div>
            <h1 className="text-3xl font-bold text-gray-900">Kosan H. Dadang</h1>
            <p className="text-gray-600 mt-2 text-sm">Kelola sewa dan kamar Anda</p>
          </div>

          {/* Form Card */}
          <form onSubmit={submit} className="space-y-5">
            {/* Email Input */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Email
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-3.5 text-gray-400" size={20} />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setError("");
                  }}
                  placeholder="nama@email.com"
                  className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-500 focus:border-transparent bg-white hover:border-gray-300 transition"
                />
              </div>
            </div>

            {/* Password Input */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Password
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
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-500 focus:border-transparent bg-white hover:border-gray-300 transition"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-3 text-gray-400 hover:text-gray-600 transition"
                >
                  {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>
            </div>

            {/* Error Alert */}
            {error && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
                <p className="text-sm text-red-700">{error}</p>
              </div>
            )}

            {/* Login Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 bg-pink-600 hover:bg-pink-700 disabled:bg-gray-300 text-white font-semibold rounded-lg transition duration-200"
            >
              {loading ? "Memproses..." : "Masuk"}
            </button>

            {/* Divider */}
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-200"></div>
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-2 bg-gradient-to-b from-white to-pink-50 text-gray-500">
                  atau
                </span>
              </div>
            </div>

            {/* Register Link */}
            <Link
              to="/register"
              className="w-full py-2.5 border-2 border-pink-200 hover:border-pink-300 text-pink-600 font-semibold rounded-lg transition text-center"
            >
              Daftar Akun Baru
            </Link>
          </form>

          {/* Footer Link */}
          <div className="text-center mt-8">
            <Link to="/" className="text-sm text-gray-600 hover:text-gray-900 font-medium">
              ← Kembali ke beranda
            </Link>
          </div>
        </div>
      </div>

      {/* Decorative Bottom */}
      <div className="h-16 bg-gradient-to-r from-pink-100 via-transparent to-pink-50"></div>
    </div>
  );
}
