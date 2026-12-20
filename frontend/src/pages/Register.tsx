import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, Eye, EyeOff, KeyRound, Mail, AlertCircle } from "lucide-react";
import { useState } from "react";
import authServices from "../services/authServices";
import type { AppUser } from "../types/auth";

interface RegisterProps {
  onRegistered: (user: AppUser) => void;
}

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

    // Validation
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
      const response = await authServices.register(
        form.nama,
        form.email,
        form.password
      );

      // Save token & user
      authServices.saveToken(response.token, {
        id: response.user.id,
        email: response.user.email,
        role: response.user.role,
        nama: response.user.nama,
      });

      // Call callback
      onRegistered({
        id: response.user.id,
        email: response.user.email,
        role: response.user.role,
        nama: response.user.nama,
      });

      navigate("/profil/edit", { replace: true });
    } catch (err: any) {
      console.error("Registration error:", err);
      setError(
        err.response?.data?.message ||
        err.message ||
        "Registrasi gagal. Silakan coba lagi."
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
          <p className="text-gray-600">Daftar akun baru</p>
        </div>

        {/* Register Card */}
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
              <h2 className="text-xl font-semibold text-gray-900">Daftar</h2>
              <p className="text-sm text-gray-600">Buat akun baru untuk mulai</p>
            </div>
          </div>

          {/* Nama Field */}
          <label className="block mb-5">
            <span className="block text-sm font-semibold text-gray-900 mb-2">
              Nama Lengkap
            </span>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                <KeyRound size={18} />
              </span>
              <input
                type="text"
                autoComplete="name"
                value={form.nama}
                onChange={(event) => update("nama", event.target.value)}
                placeholder="Nama sesuai identitas"
                className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent transition"
              />
            </div>
          </label>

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
                value={form.email}
                onChange={(event) => update("email", event.target.value)}
                placeholder="contoh@email.com"
                className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent transition"
              />
            </div>
          </label>

          {/* Password Field */}
          <label className="block mb-5">
            <span className="block text-sm font-semibold text-gray-900 mb-2">
              Password
            </span>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                <KeyRound size={18} />
              </span>
              <input
                autoComplete="new-password"
                type={showPassword ? "text" : "password"}
                value={form.password}
                onChange={(event) => update("password", event.target.value)}
                placeholder="Minimal 6 karakter"
                className="w-full pl-10 pr-12 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent transition"
              />
              <button
                type="button"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition"
                aria-label="Toggle password visibility"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </label>

          {/* Confirm Password Field */}
          <label className="block mb-6">
            <span className="block text-sm font-semibold text-gray-900 mb-2">
              Ulangi Password
            </span>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                <KeyRound size={18} />
              </span>
              <input
                autoComplete="new-password"
                type={showPassword ? "text" : "password"}
                value={form.confirm}
                onChange={(event) => update("confirm", event.target.value)}
                placeholder="Ulangi password"
                className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent transition"
              />
            </div>
          </label>

          {/* Error Message */}
          {error && (
            <div className="flex items-start gap-3 bg-red-50 border border-red-200 rounded-lg px-3 py-3 mb-6">
              <AlertCircle className="text-red-600 mt-0.5 flex-shrink-0" size={18} />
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
                Daftar
                <ArrowRight size={18} />
              </>
            )}
          </button>

          {/* Login Link */}
          <div className="mt-6 text-center">
            <p className="text-gray-600 text-sm">
              Sudah punya akun?{" "}
              <Link to="/login" className="text-pink-600 hover:text-pink-700 font-medium">
                Masuk di sini
              </Link>
            </p>
          </div>
        </form>
      </div>
    </main>
  );
}
