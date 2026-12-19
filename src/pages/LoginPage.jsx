
import { useState } from "react";
import "../styles/auth.css";
import { Link, useLocation } from "react-router-dom";
import { login } from "../lib/auth";

function LoginPage() {
  const location = useLocation();
  const [loading, setLoading] = useState(false);
const [showPassword, setShowPassword] = useState(false);
const [email, setEmail] = useState("");
const [password, setPassword] = useState("");
const [error, setError] = useState("");


const handleLogin = async (e) => {
  e.preventDefault();
  if (loading) return;
  setError("");

  if (!email.trim()) {
    setError("Email wajib diisi.");
    return;
  }

  if (!password.trim()) {
    setError("Password wajib diisi.");
    return;
  }

  const emailPattern = new RegExp("^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$");

if (!emailPattern.test(email.trim())) {
  setError("Format email tidak valid.");
  return;
}

    setLoading(true);

  try {
    await login(email, password);

  } catch (err) {
    if (err.code === "invalid_credentials") {
      setError("Email atau password salah.");
    } else if (err.code === "email_not_confirmed") {
      setError("Silakan konfirmasi email terlebih dahulu.");
    } else if (err.code === "over_request_rate_limit") {
      setError("Terlalu banyak percobaan. Silakan coba beberapa saat lagi.");
    } else {
      setError("Gagal masuk. Silakan coba kembali.");
    }
  } finally {
    setLoading(false);
  }
};

  return (
    <div className="lt-auth">
      <div className="lt-auth-grid">

        {/* Ilustrasi */}
        <div className="lt-auth-intro">
          <img
            src="/images/literaction-logo.png"
            alt="Logo LiterAction"
            className="mb-4 h-12 w-auto object-contain"
          />

          <img
            src="/images/hero-mascot.webp"
            alt="Maskot LiterAction"
            className="w-full max-w-[240px] object-contain"
          />

          <h2 className="mt-3 font-heading text-xl font-semibold text-slate-900">
            Selamat Datang Kembali!
          </h2>

          <p className="mt-2 max-w-sm text-sm leading-relaxed text-slate-600">
            Lanjutkan perjalanan belajarmu dan kembangkan kemampuan
            literasi digital bersama LiterAction.
          </p>
        </div>

        {/* Form Login */}
        <div className="flex justify-center">
          <div className="lt-auth-card">

            <div className="mb-5 text-center md:text-left">
              <div className="mb-3 flex justify-center md:hidden">
                <img
                  src="/images/literaction-logo.png"
                  alt="Logo LiterAction"
                  className="h-10 w-auto object-contain"
                />
              </div>

              <span className="text-sm font-medium text-blue-600">
                Selamat Datang
              </span>

              <h1 className="mt-1 font-heading text-2xl font-semibold text-slate-900">
                Masuk ke Akun
              </h1>

              <p className="mt-2 text-sm leading-relaxed text-slate-500">
                Masukkan email dan password untuk melanjutkan
                pembelajaranmu.
              </p>
            </div>


            <form onSubmit={handleLogin}>

              {/* Email */}
              <div className="mb-4">
                <label
                  htmlFor="email"
                  className="mb-1.5 block text-sm font-medium text-slate-700"
                >
                  Email
                </label>

                <input
  id="email"
  type="email"
  placeholder="nama@email.com"
  autoComplete="email"
  value={email}
  onChange={(e) => setEmail(e.target.value)}
  required
  className="lt-auth-input"
/>
              </div>

              {/* Password */}
              <div className="mb-5">
                <label
                  htmlFor="password"
                  className="mb-1.5 block text-sm font-medium text-slate-700"
                >
                  Password
                </label>

                <div className="relative">
                  <input
  id="password"
  type={showPassword ? "text" : "password"}
  placeholder="Masukkan password"
  autoComplete="current-password"
  value={password}
  onChange={(e) => setPassword(e.target.value)}
  required
  className="lt-auth-input lt-auth-password"
/>

                  <button
  type="button"
  onClick={() => setShowPassword(!showPassword)}
  aria-label={showPassword ? "Sembunyikan password" : "Lihat password"}
  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 transition hover:text-blue-600"
>
  {showPassword ? (
    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 3l18 18" />
      <path d="M10.6 10.6a2 2 0 0 0 2.8 2.8" />
      <path d="M9.9 5.2A10.8 10.8 0 0 1 12 5c5 0 8.5 4.5 9.5 7a11.8 11.8 0 0 1-3 4.2" />
      <path d="M6.2 6.2A12.5 12.5 0 0 0 2.5 12c1 2.5 4.5 7 9.5 7a10.8 10.8 0 0 0 3.1-.5" />
    </svg>
  ) : (
    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M2.5 12s3.5-7 9.5-7 9.5 7 9.5 7-3.5 7-9.5 7-9.5-7-9.5-7z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  )}
</button>

                </div>
              </div>

              {error && (
  <p role="status" className="lt-auth-message">
    {error}
  </p>
)}

              {/* Tombol Masuk */}
              <button
                type="submit"
                disabled={loading}
                className="lt-auth-submit"
              >
                {loading ? "Memproses..." : "Masuk"}
              </button>

            </form>

            {/* Link Register */}
            <p className="mt-5 text-center text-sm text-slate-600">
              Belum punya akun?{" "}
              <Link
                to="/register" state={location.state}
                className="font-bold text-blue-600 hover:text-blue-800"
              >
                Daftar Sekarang
              </Link>
            </p>

            {/* Kembali ke Beranda */}
            <div className="mt-4 border-t border-sky-100 pt-4 text-center">
              <Link
                to="/"
                className="text-xs font-medium text-slate-500 transition hover:text-blue-600"
              >
                ← Kembali ke Beranda
              </Link>
            </div>

          </div>
        </div>

      </div>
    </div>
  );
}

export default LoginPage;
