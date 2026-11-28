import { useState } from 'react';
import { Link } from 'react-router-dom';

const MENU = [
  { key: 'dashboard', label: 'Dashboard', icon: '▦', to: '/dashboard' },
  { key: 'topik', label: 'Topik', icon: '▣', to: '/modul' },
  { key: 'artikel', label: 'Artikel', icon: '▤', to: '/artikel' },
  { key: 'progres', label: 'Progres Belajar', icon: '◈', to: '/progress' },
];

function LearnShell({ active, title, children }) {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[#f5f9ff] text-slate-700">
      <aside className="fixed left-0 top-0 z-20 hidden h-screen w-64 flex-col border-r border-sky-100 bg-white px-6 py-7 md:flex">
        <Link to="/" className="mb-10 flex items-center">
          <img src="/images/literaction-logo.png" alt="LiterAction" className="h-11 object-contain" />
        </Link>

        <p className="mb-3 px-3 text-xs font-bold uppercase tracking-widest text-slate-400">
          Menu Utama
        </p>

        <nav className="space-y-2">
          {MENU.map((item) =>
            item.key === active ? (
              <Link
                key={item.key}
                to={item.to}
                className="flex items-center gap-3 rounded-xl bg-sky-50 px-4 py-3 font-semibold text-sky-700"
              >
                <span>{item.icon}</span>
                {item.label}
              </Link>
            ) : (
              <Link
                key={item.key}
                to={item.to}
                className="flex items-center gap-3 rounded-xl px-4 py-3 text-slate-500 transition hover:bg-sky-50 hover:text-sky-700"
              >
                <span>{item.icon}</span>
                {item.label}
              </Link>
            )
          )}
        </nav>

        <div className="mt-auto rounded-2xl bg-sky-50 p-4">
          <p className="text-sm font-bold text-sky-800">Terus Semangat!</p>
          <p className="mt-2 text-xs leading-relaxed text-slate-500">
            Setiap langkah kecil membawamu menjadi pengguna digital yang lebih cerdas.
          </p>
          <img
            src="/images/hero-mascot.webp"
            alt="Maskot LiterAction"
            className="mx-auto mt-3 h-24 object-contain"
          />
        </div>

        <Link
          to="/"
          className="mt-5 rounded-xl px-4 py-3 text-sm font-medium text-slate-500 transition hover:bg-red-50 hover:text-red-500"
        >
          ↩ Keluar
        </Link>
      </aside>

      <div className="sticky top-0 z-30 border-b border-sky-100 bg-white shadow-sm md:hidden">
        <div className="flex items-center justify-between px-5 py-3">
          <Link to="/">
            <img src="/images/literaction-logo.png" alt="LiterAction" className="h-9 w-auto object-contain" />
          </Link>
          <button
            type="button"
            onClick={() => setMenuOpen(!menuOpen)}
            className="rounded-xl bg-sky-50 px-4 py-2 text-sm font-semibold text-sky-700"
          >
            {menuOpen ? '✕ Tutup' : '☰ Menu'}
          </button>
        </div>

        {menuOpen && (
          <nav className="flex flex-col gap-2 border-t border-sky-100 bg-white px-5 py-4">
            {MENU.map((item) => (
              <Link
                key={item.key}
                to={item.to}
                onClick={() => setMenuOpen(false)}
                className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm ${
                  item.key === active
                    ? 'bg-sky-50 font-semibold text-sky-700'
                    : 'text-slate-600 hover:bg-sky-50'
                }`}
              >
                {item.icon} {item.label}
              </Link>
            ))}
            <Link
              to="/"
              onClick={() => setMenuOpen(false)}
              className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm text-red-500 hover:bg-red-50"
            >
              ↩ Keluar
            </Link>
          </nav>
        )}
      </div>

      <main className="min-w-0 md:ml-64">
        <div className="mx-auto max-w-[1250px] px-5 py-5 sm:px-7 lg:px-8">
          <header className="mb-8">
            <p className="text-sm font-medium text-slate-400">Ruang Belajar LiterAction</p>
            <h1 className="mt-1 text-2xl font-bold text-slate-800">{title}</h1>
          </header>

          {children}

          <footer className="border-t border-sky-100 py-5 text-center text-xs text-slate-400">
            © {new Date().getFullYear()} LiterAction. Belajar, Investigasi, Berpikir Kritis.
          </footer>
        </div>
      </main>
    </div>
  );
}

export default LearnShell;
