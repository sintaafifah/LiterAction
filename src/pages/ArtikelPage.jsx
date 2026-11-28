import { Link, useSearchParams } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { ARTICLES, PILLAR_COVER } from "../data/artikelData";
import { PILLARS, getPillar } from "../data/topics";

function ArtikelPage() {
  const [params, setParams] = useSearchParams();
  const active = PILLARS.some((p) => p.id === params.get("pilar")) ? params.get("pilar") : "semua";
  const list = active === "semua" ? ARTICLES : ARTICLES.filter((a) => a.pillar === active);

  const chooseFilter = (id) => setParams(id === "semua" ? {} : { pilar: id });

  return (
    <div className="bg-white">
      <Navbar />

      <main>
        <section className="bg-gradient-to-br from-sky-50 via-white to-blue-50 px-5 py-14">
          <div className="mx-auto max-w-[1080px]">
            <span className="inline-flex rounded-full border border-blue-100 bg-white px-3 py-1.5 font-heading text-sm font-bold text-blue-700 shadow-sm">
              Artikel LiterAction
            </span>
            <h1 className="mt-4 font-heading text-3xl font-extrabold text-slate-900 md:text-4xl">
              Temukan Artikel Terbaru
            </h1>
            <p className="mt-3 max-w-2xl text-base leading-relaxed text-slate-600">
              Bacaan singkat dan praktis untuk memperkuat literasi digitalmu,
              dari keamanan akun sampai etika bermedia.
            </p>
          </div>
        </section>

        <section className="px-5 py-12">
          <div className="mx-auto max-w-[1080px]">
            <div className="mb-8 flex flex-wrap gap-2">
              {[{ id: "semua", name: "Semua" }, ...PILLARS].map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => chooseFilter(p.id)}
                  className={`rounded-full px-5 py-2.5 font-heading text-sm font-semibold transition ${
                    active === p.id
                      ? "bg-blue-600 text-white shadow-sm"
                      : "border border-sky-100 bg-white text-slate-600 hover:bg-sky-50 hover:text-blue-700"
                  }`}
                >
                  {p.name}
                </button>
              ))}
            </div>

            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {list.map((item) => {
                const pillar = getPillar(item.pillar);
                return (
                  <Link
                    key={item.slug}
                    to={`/artikel/${item.slug}`}
                    className="group flex flex-col overflow-hidden rounded-[22px] border-2 border-sky-100 bg-white shadow-sm transition hover:-translate-y-1 hover:border-sky-300 hover:shadow-lg"
                  >
                    <div className="relative h-40 overflow-hidden bg-sky-50">
                      <img
                        src={PILLAR_COVER[item.pillar]}
                        alt=""
                        className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                      />
                      <span
                        className="absolute left-3 top-3 rounded-full bg-white px-3 py-1 text-[11px] font-bold shadow-sm"
                        style={{ color: pillar.color }}
                      >
                        {pillar.name}
                      </span>
                    </div>

                    <div className="flex flex-1 flex-col p-5">
                      <span className="mb-2 text-xs font-semibold text-slate-400">
                        {item.minutes} menit baca
                      </span>
                      <h2 className="font-heading text-lg font-bold leading-snug text-slate-900 transition group-hover:text-blue-600">
                        {item.title}
                      </h2>
                      <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-600">
                        {item.excerpt}
                      </p>
                      <span className="mt-4 font-heading text-sm font-bold text-blue-600">
                        Baca artikel →
                      </span>
                    </div>
                  </Link>
                );
              })}
            </div>

            {list.length === 0 && (
              <p className="py-16 text-center text-slate-500">
                Belum ada artikel untuk pilar ini.
              </p>
            )}
          </div>
        </section>

        <section className="bg-gradient-to-r from-blue-600 to-sky-500 px-5 py-14">
          <div className="mx-auto max-w-3xl text-center">
            <h2 className="font-heading text-3xl font-extrabold !text-white">
              Siap Jadi Pengguna Digital yang Cerdas?
            </h2>
            <p className="mt-4 leading-relaxed text-blue-50">
              Lanjutkan dari membaca ke praktik: pelajari materi, selidiki
              kasus nyata, lalu uji pemahamanmu.
            </p>
            <Link
              to="/modul"
              className="mt-8 inline-flex rounded-full bg-white px-8 py-3 font-heading font-bold text-blue-700 shadow-md transition hover:-translate-y-1 hover:bg-blue-50"
            >
              Mulai Belajar
            </Link>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}

export default ArtikelPage;