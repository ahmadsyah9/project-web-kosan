import { Link } from "react-router-dom";
import { ArrowRight, Eye, EyeOff, KeyRound, UserRound } from "lucide-react";
import { useState } from "react";
import { authServices } from "../services/authServices";
import type { AppUser } from "../types/auth";

interface LoginProps {
  onLogin: (user: AppUser) => void;
}

export default function Login({ onLogin }: LoginProps) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    try {
      const response = await authServices.login(username, password);
      setError("");
      onLogin(response.user);
    } catch (err: any) {
      setError(err.message || "Login gagal. Coba lagi.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="login-page">
      <div className="login-orbit orbit-one" />
      <div className="login-orbit orbit-two" />
      <section className="login-content">
        <div className="login-brand">
          <h1>
            <span>Kosan</span> H. Dadang
          </h1>
          <p>Sistem informasi manajemen kos</p>
        </div>
        <form className="login-card" onSubmit={submit}>
          <div className="login-card-heading">
            <span className="login-card-mark">
              <KeyRound size={18} />
            </span>
            <div>
              <h2>Selamat datang</h2>
              <p>Masuk ke ruang Anda.</p>
            </div>
          </div>
          <label className="login-field">
            <span>Username</span>
            <div className="login-input-wrap">
              <UserRound size={17} />
              <input
                autoComplete="username"
                value={username}
                onChange={(event) => {
                  setUsername(event.target.value);
                  setError("");
                }}
                placeholder="Masukkan username"
              />
            </div>
          </label>
          <label className="login-field">
            <span>Password</span>
            <div className="login-input-wrap">
              <KeyRound size={17} />
              <input
                autoComplete="current-password"
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(event) => {
                  setPassword(event.target.value);
                  setError("");
                }}
                placeholder="Masukkan password"
              />
              <button
                type="button"
                className="password-toggle"
                aria-label="Tampilkan password"
                onClick={() => setShowPassword((visible) => !visible)}
              >
                {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
              </button>
            </div>
          </label>
          {error && (
            <p className="login-error" role="alert">
              {error}
            </p>
          )}
          <button
            className="login-submit"
            type="submit"
            disabled={loading}
          >
            {loading ? "Memproses..." : "Masuk"} <ArrowRight size={17} />
          </button>
        </form>
        <p className="login-footer">
          <Link className="text-link" to="/">
            Kembali ke profil kos
          </Link>
          <span className="login-footer-divider">·</span>Belum punya akun?{" "}
          <Link className="text-link" to="/register">
            Daftar di sini
          </Link>
        </p>
      </section>
    </main>
  );
}
