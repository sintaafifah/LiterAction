import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { logout } from "../lib/auth";

const navLinks = [
  { label: "Beranda", to: "/", end: true },
  { label: "Artikel", to: "/artikel" },
  { label: "Topik", to: "/modul" },
  { label: "Progres", to: "/progress" },
];

const navClass = ({ isActive }) =>
  `font-body text-[16px] font-semibold transition hover:text-blue-600 ${
    isActive ? "!text-blue-600 bg-blue-50 rounded-lg px-3 py-3" : "!text-slate-700 px-3 py-3"
  }`;

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [error, setError] = useState("");

  const { user, loading, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const fullName =
    user?.user_metadata?.full_name?.trim() ||
    user?.email?.split("@")[0] ||
    "Pengguna";

  const handleLogout = async () => {
    if (loggingOut) return;

    setLoggingOut(true);
    setError("");

    try {
      await logout();
      setMenuOpen(false);
      navigate("/", { replace: true });
    } catch {
      setError("Gagal keluar. Silakan coba kembali.");
    } finally {
      setLoggingOut(false);
    }
  };

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200 bg-white">
      <nav
        aria-label="Navigasi utama"
        className="mx-auto flex min-h-[72px] max-w-[1200px] items-center justify-between gap-4 px-5 lg:px-8 py-3"
      >
        <Link
          to="/"
          onClick={() => setMenuOpen(false)}
          className="flex shrink-0 items-center gap-2"
        >
          <img
            src="/images/literaction-logo.png"
            alt="LiterAction"
            className="h-10 w-auto object-contain"
          />
        </Link>

        <div className="hidden items-center gap-1 xl:gap-4 lg:flex">
          {navLinks.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.end}
              className={navClass}
            >
              {link.label}
            </NavLink>
          ))}
        </div>

        <div className="hidden items-center gap-3 lg:flex">
          {loading ? (
            <span className="font-ui text-sm text-slate-400">
              Memuat...
            </span>
          ) : isAuthenticated ? (
            <>
              <div className="flex min-w-0 items-center gap-2">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-blue-100 font-ui text-sm font-bold text-blue-600">
                  {fullName.charAt(0).toUpperCase()}
                </div>

                <span
                  title={fullName}
                  className="max-w-[96px] truncate font-ui text-sm font-semibold text-slate-700"
                >
                  {fullName}
                </span>
              </div>

              <button
                type="button"
                onClick={handleLogout}
                disabled={loggingOut}
                className="rounded-full border border-blue-600 min-h-11 px-4 py-2 font-ui text-sm font-bold text-blue-600 transition hover:bg-blue-50 disabled:opacity-50"
              >
                {loggingOut ? "Memproses..." : "Keluar"}
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="rounded-full border border-blue-600 min-h-11 px-5 py-2 font-ui text-sm font-bold !text-blue-600 transition hover:bg-blue-50"
              >
                Masuk
              </Link>

              <Link
                to="/register"
                className="rounded-full bg-blue-600 min-h-11 px-5 py-2 font-ui text-sm font-bold !text-white transition hover:bg-blue-700"
              >
                Daftar
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => setMenuOpen(open => !open)}
          aria-label={menuOpen ? "Tutup menu" : "Buka menu"}
          aria-expanded={menuOpen}
          aria-controls="mobile-navigation"
          className="rounded-lg p-2 text-2xl text-blue-600 hover:bg-blue-50 lg:hidden"
        >
          {menuOpen ? "✕" : "☰"}
        </button>
      </nav>

      {error && (
        <p role="alert" className="px-5 pb-3 text-center text-sm text-red-600">
          {error}
        </p>
      )}

      <div
        id="mobile-navigation"
        className={`${menuOpen ? "block" : "hidden"} border-t border-sky-100 bg-white px-5 py-4 lg:hidden`}
      >
        <div className="mx-auto flex max-w-[1200px] flex-col gap-4">
          {navLinks.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.end}
              onClick={() => setMenuOpen(false)}
              className={navClass}
            >
              {link.label}
            </NavLink>
          ))}

          {loading ? (
            <span className="font-ui text-sm text-slate-400">
              Memuat...
            </span>
          ) : isAuthenticated ? (
            <div className="flex flex-col gap-3 border-t border-sky-100 pt-4">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-100 font-ui font-bold text-blue-600">
                  {fullName.charAt(0).toUpperCase()}
                </div>

                <div className="min-w-0">
                  <p className="truncate font-ui text-sm font-semibold text-slate-700">
                    {fullName}
                  </p>
                  <p className="truncate text-xs text-slate-500">
                    {user?.email}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={handleLogout}
                disabled={loggingOut}
                className="rounded-full border border-blue-600 min-h-11 px-4 py-2 text-center font-ui text-sm font-bold text-blue-600 disabled:opacity-50"
              >
                {loggingOut ? "Memproses..." : "Keluar"}
              </button>
            </div>
          ) : (
            <div className="flex gap-3 pt-2">
              <Link
                to="/login"
                onClick={() => setMenuOpen(false)}
                className="flex-1 rounded-full border border-blue-600 min-h-11 px-4 py-2 text-center font-ui text-sm font-bold !text-blue-600"
              >
                Masuk
              </Link>

              <Link
                to="/register"
                onClick={() => setMenuOpen(false)}
                className="flex-1 rounded-full bg-blue-600 px-4 py-2 text-center font-ui text-sm font-bold !text-white"
              >
                Daftar
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

export default Navbar;
