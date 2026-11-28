import { useState } from "react";
import { Link, NavLink } from "react-router-dom";

const navLinks = [
  { label: "Beranda", to: "/", end: true },
  { label: "Artikel", to: "/artikel" },
  { label: "Topik", to: "/modul" },
  { label: "Progres", to: "/progress" },
];

const desktopClass = ({ isActive }) =>
  `font-heading text-sm font-semibold transition hover:text-blue-600 ${
    isActive ? "text-blue-600 bg-blue-50 rounded-lg px-3 py-2" : "text-slate-700 px-3 py-2"
  }`;

const mobileClass = ({ isActive }) =>
  `font-heading text-sm font-semibold hover:text-blue-600 ${
    isActive ? "text-blue-600 bg-blue-50 rounded-lg px-3 py-2" : "text-slate-700 px-3 py-2"
  }`;

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b-2 border-sky-100 bg-white">
      <nav className="mx-auto flex min-h-16 max-w-[1080px] items-center justify-between px-5 py-3">
        <Link to="/" onClick={() => setMenuOpen(false)} className="flex shrink-0 items-center gap-2">
          <img
            src="/images/literaction-logo.png"
            alt="LiterAction"
            className="h-12 w-auto object-contain"
          />
        </Link>

        <div className="hidden items-center gap-7 md:flex">
          {navLinks.map((link) => (
            <NavLink key={link.to} to={link.to} end={link.end} className={desktopClass}>
              {link.label}
            </NavLink>
          ))}
        </div>

        <div className="hidden items-center gap-3 md:flex">
          <Link
            to="/login"
            className="rounded-full border border-blue-600 px-5 py-2 font-heading text-sm font-bold text-blue-600 transition hover:bg-blue-50"
          >
            Masuk
          </Link>

          <Link
            to="/register"
            className="rounded-full bg-blue-600 px-5 py-2 font-heading text-sm font-bold !text-white  transition hover:bg-blue-700"
          >
            Daftar
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label={menuOpen ? "Tutup menu" : "Buka menu"}
          aria-expanded={menuOpen}
          aria-controls="mobile-navigation"
          className="rounded-lg p-2 text-2xl text-blue-600 hover:bg-blue-50 md:hidden"
        >
          {menuOpen ? "✕" : "☰"}
        </button>
      </nav>

      {menuOpen && (
        <div id="mobile-navigation" className="border-t border-sky-100 bg-white px-5 py-4  md:hidden">
          <div className="mx-auto flex max-w-[1080px] flex-col gap-4">
            {navLinks.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.end}
                onClick={() => setMenuOpen(false)}
                className={mobileClass}
              >
                {link.label}
              </NavLink>
            ))}

            <div className="flex gap-3 pt-2">
              <Link
                to="/login"
                onClick={() => setMenuOpen(false)}
                className="flex-1 rounded-full border border-blue-600 px-4 py-2 text-center font-heading text-sm font-bold text-blue-600"
              >
                Masuk
              </Link>

              <Link
                to="/register"
                onClick={() => setMenuOpen(false)}
                className="flex-1 rounded-full bg-blue-600 px-4 py-2 text-center font-heading text-sm font-bold text-white"
              >
                Daftar
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}

export default Navbar;