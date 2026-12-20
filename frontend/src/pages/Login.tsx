import { Link } from "react-router-dom";
import { ArrowRight, Eye, EyeOff, KeyRound, Mail } from "lucide-react";
import { useState } from "react";
import authServices from "../services/authServices";
import type { AppUser } from "../types/auth";

interface LoginProps {
  onLogin: (user: AppUser) => void;
}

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
      // Validate input
      if (!email.trim() || !password.trim()) {
        setError("Email dan password harus diisi.");
        setLoading(false);
        return;
      }

      // Call API login
      const response = await authServices.login(email, password);

      // Save token & user
      authServices.saveToken(response.token, {
        id: response.user.id,
        email: response.user.email,
        role: response.user.role,
        nama: response.user.nama,
      });

      // Trigger login callback
      onLogin({
        id: response.user.id,
        email: response.user.email,
        role: response.user.role,
        nama: response.user.nama,
      });

      setError("");
    } catch (err: any) {
      console.error("Login error:", err);
      setError(
        err.response?.data?.message ||
        err.message ||
        "Login gagal. Periksa email dan password Anda."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-pink-50 to-white flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Brand */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">
            <span className="text-pink-600">Kosan</span> H. Dadang
          </h1>
          <p className="text-gray-600">Kelola sewa dan kamar Anda</p>
        </div>

        {/* Login Card */}
        <form
          className="bg-white rounded-xl shadow-lg border border-pink-100 p-8"
          onSubmit={submit}
        >
          {/* Card Header */}
          <div className="flex items-center gap-3 mb-6">
            <div className="w-12 h-12 rounded-lg bg-pink-100 text-pink-600 flex items-center justify-center">
              <KeyRound size={24} />
            </div>
            <div>
              <h2 className="text-xl font-semibold text-gray-900">Masuk</h2>
              <p className="text-sm text-gray-600">Kelola akun sewa Anda</p>
            </div>
          </div>

          {/* Email Field */}
          <label className="block mb-5">
            <span className="block text-sm font-semibold text-gray-900 mb-2">
              Email
            </span>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                <Mail size={18} />
              </span>
              <input
                type="email"
                autoComplete="email"
                value={email}
                onChange={(event) => {
                  setEmail(event.target.value);
                  setError("");
                }}
                placeholder="contoh@email.com"
                className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent transition"
              />
            </div>
          </label>

          {/* Password Field */}
          <label className="block mb-6">
            <span className="block text-sm font-semibold text-gray-900 mb-2">
              Password
            </span>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                <KeyRound size={18} />
              </span>
              <input
                autoComplete="current-password"
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(event) => {
                  setPassword(event.target.value);
                  setError("");
                }}
                placeholder="Masukkan password"
                className="w-full pl-10 pr-12 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent transition"
              />
              <button
                type="button"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition"
                aria-label={showPassword ? "Sembunyikan password" : "Tampilkan password"}
                onClick={() => setShowPassword((visible) => !visible)}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </label>

          {/* Error Message */}
          {error && (
            <div className="flex items-start gap-3 bg-red-50 border border-red-200 rounded-lg px-3 py-3 mb-6">
              <span className="text-red-600 mt-0.5">⚠️</span>
              <p className="text-sm text-red-700">{error}</p>
            </div>
          )}

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full px-4 py-3 bg-pink-600 hover:bg-pink-700 disabled:bg-gray-400 text-white font-semibold rounded-lg flex items-center justify-center gap-2 transition"
          >
            {loading ? (
              <>
                <span className="inline-block animate-spin">⌛</span>
                Memproses...
              </>
            ) : (
              <>
                Masuk
                <ArrowRight size={18} />
              </>
            )}
          </button>

          {/* Back Link */}
          <div className="mt-6 text-center">
            <Link to="/" className="text-pink-600 hover:text-pink-700 font-medium transition">
              ← Kembali ke beranda
            </Link>
          </div>
        </form>
      </div>
    </main>
  );
}