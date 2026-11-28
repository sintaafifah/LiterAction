import { Link } from "react-router-dom";

const footerLinks = [
  { label: "Beranda", to: "/" },
  { label: "Artikel", to: "/artikel" },
  { label: "Topik", to: "/modul" },
  { label: "Progres", to: "/progress" },
  { label: "Tentang Kami", to: "/#tentang" },
  { label: "Empat Pilar", to: "/#pilar" },
];

function Footer() {
  return (
    <footer className="border-t-2 border-sky-100 bg-sky-50">
      <div className="mx-auto max-w-[1080px] px-5 py-10">
        <div className="grid gap-8 md:grid-cols-3">
          <div>
            <img
              src="/images/literaction-logo.png"
              alt="LiterAction"
              className="mb-4 h-12 w-auto object-contain"
            />

            <p className="max-w-xs text-sm leading-relaxed text-slate-600">
              Platform pembelajaran literasi digital untuk membangun
              kemampuan, budaya, etika, dan keamanan di dunia digital.
            </p>
          </div>

          <div>
            <h3 className="mb-4 font-heading text-lg font-bold text-slate-900">
              Navigasi
            </h3>

            <ul className="grid grid-cols-2 gap-x-6 gap-y-2 text-sm text-slate-600">
              {footerLinks.map((link) => (
                <li key={link.label}>
                  <Link to={link.to} className="transition hover:text-blue-600">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="mb-4 font-heading text-lg font-bold text-slate-900">
              LiterAction
            </h3>

            <p className="text-sm leading-relaxed text-slate-600">
              Belajar, Investigasi, Berpikir Kritis.
            </p>

            <p className="mt-3 text-sm text-slate-600">
              Mari menjadi pengguna digital yang cerdas dan bertanggung jawab.
            </p>
          </div>
        </div>

        <div className="mt-10 border-t border-sky-200 pt-5 text-center">
          <p className="text-xs text-slate-500">
            © {new Date().getFullYear()} LiterAction. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}

export default Footer;