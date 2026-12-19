import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import MainLayout from "../layouts/MainLayout";
import ArticleCard from "../components/ArticleCard";
import { fetchArticles } from "../lib/content";
import { useContentQuery } from "../lib/useContentQuery";
import { useContent } from "../context/ContentContext";

// Urutan artikel pilihan (indeks pada ARTICLES), sama seperti di prototipe HTML.
const FEATURED = [
  "jejak-digital-apa-yang-internet-ketahui-tentangmu",
  "ai-dalam-kehidupan-sehari-hari-membantu-atau-menggantikan",
  "tiga-pertanyaan-sebelum-membagikan-data",
  "hoaks-atau-fakta-cara-cek-informasi-viral",
];
const FIRST_BATCH = 6;

function ArtikelPage() {
  const slider = useRef(null);
  const [showAll, setShowAll] = useState(false);

  const { data: ARTICLES, loading, error, reload } = useContentQuery(fetchArticles);
  const { loading: pillarsLoading, error: pillarsError, reload: reloadPillars } = useContent();
  const featured = FEATURED.map((slug) => ARTICLES.find((item) => item.slug === slug)).filter(Boolean);
  const list = showAll ? ARTICLES : ARTICLES.slice(0, FIRST_BATCH);

  const slide = (direction) => {
    const el = slider.current;
    if (!el) return;
    el.scrollBy({ left: direction * (el.clientWidth * 0.8), behavior: "smooth" });
  };

  if (loading || pillarsLoading || error || pillarsError) {
    return (
      <MainLayout>
        <div className="mx-auto max-w-[720px] px-5 py-24 text-center">
          {error || pillarsError ? (
            <button onClick={() => { reload(); reloadPillars(); }}>
              Konten gagal dimuat. Coba kembali.
            </button>
          ) : <p>Memuat artikel...</p>}
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
        {/* 1. Judul + Artikel Pilihan */}
        <section className="bg-[#f5f9ff] px-5 py-14">
          <div className="mx-auto max-w-[1080px]">
            <h1 className="font-heading text-3xl font-extrabold text-slate-900 md:text-4xl">
              Temukan Artikel Terbaru
            </h1>
            <p className="mt-3 max-w-2xl text-base leading-relaxed text-slate-600">
              Bacaan singkat dan praktis untuk memperkuat literasi digitalmu, dari keamanan akun
              sampai etika bermedia.
            </p>

            <div className="mb-5 mt-10 flex items-center justify-between">
              <h2 className="font-heading text-xl font-bold text-slate-900">Artikel Pilihan</h2>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => slide(-1)}
                  aria-label="Geser ke kiri"
                  className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-sky-100 bg-white text-xl text-blue-600 transition hover:bg-sky-50"
                >
                  ‹
                </button>
                <button
                  type="button"
                  onClick={() => slide(1)}
                  aria-label="Geser ke kanan"
                  className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-sky-100 bg-white text-xl text-blue-600 transition hover:bg-sky-50"
                >
                  ›
                </button>
              </div>
            </div>

            <div
              ref={slider}
              className="-mx-1 flex snap-x snap-mandatory gap-6 overflow-x-auto px-1 pb-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            >
              {featured.map((item) => (
                <ArticleCard
                  key={item.slug}
                  item={item}
                  className="w-[270px] shrink-0 snap-start sm:w-[320px]"
                />
              ))}
            </div>
          </div>
        </section>

        {/* 2. Artikel untuk Kamu */}
        <section className="px-5 py-12">
          <div className="mx-auto max-w-[1080px]">
            <h2 className="mb-8 font-heading text-2xl font-extrabold text-slate-900">
              Artikel <em className="not-italic text-blue-600">untuk Kamu</em>
            </h2>

            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {list.map((item) => (
                <ArticleCard key={item.slug} item={item} />
              ))}
            </div>

            {!showAll && ARTICLES.length > FIRST_BATCH && (
              <div className="mt-8 text-center">
                <button
                  type="button"
                  onClick={() => setShowAll(true)}
                  className="rounded-full bg-blue-600 px-8 py-3 font-heading text-sm font-bold text-white  transition hover:bg-blue-700"
                >
                  Lihat Lainnya
                </button>
              </div>
            )}
          </div>
        </section>

        {/* 3. Ajakan belajar */}
        <section className="bg-blue-700 px-5 py-14">
          <div className="mx-auto max-w-3xl text-center">
            <h2 className="font-heading text-3xl font-extrabold !text-white">
              Siap Jadi Pengguna Digital yang Cerdas?
            </h2>
            <p className="mt-4 leading-relaxed text-blue-50">
              Lanjutkan dari membaca ke praktik: pelajari materi, selidiki kasus nyata, lalu uji
              pemahamanmu.
            </p>
            <Link
              to="/modul"
              className="mt-8 inline-flex rounded-full bg-white px-8 py-3 font-ui font-bold !text-blue-700  transition  hover:bg-blue-50"
            >
              Mulai Belajar
            </Link>
          </div>
        </section>
      </MainLayout>
  );
}

export default ArtikelPage;