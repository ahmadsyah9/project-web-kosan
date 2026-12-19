import { Link } from "react-router-dom";
import { ArrowRight, Eye, EyeOff, KeyRound, UserRound } from "lucide-react";
import { useState } from "react";
import { createDemoTenantAccount } from "../lib/kosanStore";
import type { AppUser } from "../types/auth";

interface RegisterProps {
  onRegistered: (user: AppUser) => void;
}

export default function Register({ onRegistered }: RegisterProps) {
  const [form, setForm] = useState({
    username: "",
    name: "",
    password: "",
    confirm: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");

  function update(field: string, value: string) {
    setForm((current) => ({ ...current, [field]: value }));
    setError("");
  }

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    try {
      const account = createDemoTenantAccount({
        username: form.username,
        name: form.name,
        password: form.password,
      });
      onRegistered(account);
    } catch (registrationError: any) {
      setError(registrationError.message);
    }
  }
  return (
    <main className="login-page register-page">
      <div className="login-orbit orbit-one" />
      <div className="login-orbit orbit-two" />
      <section className="login-content">
        <div className="login-brand">
          <h1>
            <span>Kosan</span> H. Dadang
          </h1>
          <p>Akun demo tersimpan di browser ini.</p>
        </div>
        <form className="login-card" onSubmit={submit}>
          <div className="login-card-heading">
            <span className="login-card-mark">
              <UserRound size={18} />
            </span>
            <div>
              <h2>Buat akun penyewa</h2>
              <p>Isi seperlunya, atau lanjutkan dengan data demo.</p>
            </div>
          </div>
          <label className="login-field">
            <span>Nama lengkap (opsional)</span>
            <div className="login-input-wrap">
              <UserRound size={17} />
              <input
                value={form.name}
                onChange={(event) => update("name", event.target.value)}
                placeholder="Contoh: Siti Rahayu"
              />
            </div>
          </label>
          <label className="login-field">
            <span>Username (opsional)</span>
            <div className="login-input-wrap">
              <UserRound size={17} />
              <input
                autoComplete="username"
                value={form.username}
                onChange={(event) => update("username", event.target.value)}
                placeholder="Buat username"
              />
            </div>
          </label>
          <label className="login-field">
            <span>Password (opsional)</span>
            <div className="login-input-wrap">
              <KeyRound size={17} />
              <input
                autoComplete="new-password"
                type={showPassword ? "text" : "password"}
                value={form.password}
                onChange={(event) => update("password", event.target.value)}
                placeholder="Minimal 6 karakter"
              />
              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword((visible) => !visible)}
                aria-label="Tampilkan password"
              >
                {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
              </button>
            </div>
          </label>
          <label className="login-field">
            <span>Ulangi password (opsional)</span>
            <div className="login-input-wrap">
              <KeyRound size={17} />
              <input
                autoComplete="new-password"
                type={showPassword ? "text" : "password"}
                value={form.confirm}
                onChange={(event) => update("confirm", event.target.value)}
                placeholder="Ulangi password"
              />
            </div>
          </label>
          {error && (
            <p className="login-error" role="alert">
              {error}
            </p>
          )}
          <button className="login-submit" type="submit">
            Buat akun <ArrowRight size={17} />
          </button>
          <p className="login-helper">
            Username dibuat otomatis bila kosong. Password demo:{" "}
            <strong>demo1234</strong>.
          </p>
        </form>
        <p className="login-footer">
          Sudah punya akun?{" "}
          <Link className="text-link" to="/login">
            Masuk di sini
          </Link>
        </p>
      </section>
    </main>
  );
}
