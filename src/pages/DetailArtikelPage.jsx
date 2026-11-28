import { Link, useParams } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { PILLAR_COVER, getArticle, relatedArticles } from "../data/artikelData";
import { getPillar } from "../data/topics";

function DetailArtikelPage() {
  const { slug } = useParams();
  const article = getArticle(slug);

  if (!article) {
    return (
      <div className="bg-white">
        <Navbar />
        <main className="mx-auto max-w-[720px] px-5 py-24 text-center">
          <h1 className="font-heading text-2xl font-extrabold text-slate-900">
            Artikel tidak ditemukan
          </h1>
          <p className="mt-3 text-slate-600">
            Artikel yang kamu cari tidak ada atau sudah dipindahkan.
          </p>
          <Link
            to="/artikel"
            className="mt-6 inline-flex rounded-full bg-blue-600 px-6 py-3 font-heading text-sm font-bold !text-white hover:bg-blue-700"
          >
            Lihat semua artikel
          </Link>
        </main>
        <Footer />
      </div>
    );
  }

  const pillar = getPillar(article.pillar);
  const related = relatedArticles(article);

  return (
    <div className="bg-white">
      <Navbar />

      <main className="px-5 py-10">
        <div className="mx-auto max-w-[760px]">
          <nav className="mb-6 text-sm text-slate-500" aria-label="Breadcrumb">
            <Link to="/artikel" className="hover:text-blue-600">
              Artikel
            </Link>
            <span className="mx-2">›</span>
            <span className="text-slate-700">{pillar.name}</span>
          </nav>

          <article>
            <img
              src={PILLAR_COVER[article.pillar]}
              alt=""
              className="mb-6 h-56 w-full rounded-[22px] object-cover"
            />

            <div className="mb-3 flex flex-wrap items-center gap-2">
              <span
                className="rounded-full bg-sky-50 px-3 py-1 text-xs font-bold"
                style={{ color: pillar.color }}
              >
                {pillar.name}
              </span>
              <span className="text-xs font-semibold text-slate-400">
                {article.minutes} menit baca
              </span>
            </div>

            <h1 className="font-heading text-3xl font-extrabold leading-tight text-slate-900 md:text-4xl">
              {article.title}
            </h1>
            <p className="mt-4 text-lg leading-relaxed text-slate-600">
              {article.excerpt}
            </p>

            <div className="mt-8 space-y-5 text-base leading-relaxed text-slate-700">
              {article.body.map((block, i) => {
                if (block.type === "h") {
                  return (
                    <h2 key={i} className="pt-2 font-heading text-xl font-bold text-slate-900">
                      {block.text}
                    </h2>
                  );
                }
                if (block.type === "ul") {
                  return (
                    <ul key={i} className="list-disc space-y-2 pl-6">
                      {block.items.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  );
                }
                return <p key={i}>{block.text}</p>;
              })}
            </div>
          </article>

          <div className="mt-10 rounded-[22px] bg-sky-50 p-6">
            <h2 className="font-heading text-lg font-bold text-slate-900">
              Lanjutkan dari membaca ke praktik
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              Pelajari materi, selidiki kasus nyata, lalu uji pemahamanmu.
            </p>
            <Link
              to={`/modul?pilar=${article.pillar}`}
              className="mt-4 inline-flex rounded-full bg-blue-600 px-6 py-3 font-heading text-sm font-bold !text-white hover:bg-blue-700"
            >
              Jelajahi topik {pillar.name}
            </Link>
          </div>
        </div>

        <section className="mx-auto mt-14 max-w-[1080px]">
          <h2 className="mb-6 font-heading text-2xl font-extrabold text-slate-900">
            Baca artikel ini juga
          </h2>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((item) => (
              <Link
                key={item.slug}
                to={`/artikel/${item.slug}`}
                className="rounded-[22px] border-2 border-sky-100 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:border-sky-300 hover:shadow-lg"
              >
                <span className="text-xs font-semibold text-slate-400">
                  {item.minutes} menit baca
                </span>
                <h3 className="mt-2 font-heading text-base font-bold text-slate-900">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  {item.excerpt}
                </p>
              </Link>
            ))}
          </div>
          <p className="mt-6">
            <Link to="/artikel" className="font-heading text-sm font-bold text-blue-600">
              Lihat semua artikel →
            </Link>
          </p>
        </section>
      </main>

      <Footer />
    </div>
  );
}

export default DetailArtikelPage;