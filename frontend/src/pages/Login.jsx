import { Link } from "react-router-dom";
import { ArrowRight, Eye, EyeOff, KeyRound, UserRound } from "lucide-react";
import { useState } from "react";
import { authenticate, readStore } from "../lib/kosanStore";

export default function Login({ onLogin }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  function submit(event) {
    event.preventDefault();
    const account = authenticate(username, password);
    if (!account) return setError("Username atau password belum sesuai.");
    setError("");
    onLogin(account);
  }
  function enterAdminDemo() {
    const admin = readStore().accounts.find(
      (account) => account.role === "admin",
    );
    if (admin) onLogin(admin);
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
          <button className="login-submit" type="submit">
            Masuk <ArrowRight size={17} />
          </button>
          <button
            className="login-admin-demo"
            type="button"
            onClick={enterAdminDemo}
          >
            Masuk sebagai admin demo
          </button>
          {/* <p className="login-helper">
            Akun penyewa demo: gunakan username yang tampil di dashboard dan
            password <strong>demo1234</strong> jika dikosongkan saat daftar.
          </p> */}
        </form>
        <p className="login-footer">
          <Link className="text-link" to="/">
            Kembali ke profil kos
          </Link>
          <span className="login-footer-divider">·</span>Belum punya akun?{" "}
          <Link className="text-link" to="/pesan-kamar">
             Pesan kamar
          </Link>
        </p>
      </section>
    </main>
  );
}
