import { useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import MainLayout from "../layouts/MainLayout";
import ArticleCard from "../components/ArticleCard";
import { fetchArticles } from "../lib/content";
import { useContentQuery } from "../lib/useContentQuery";
import { useContent } from "../context/ContentContext";

const FEATURED_SLUGS = [
  "jejak-digital-apa-yang-internet-ketahui-tentangmu",
  "ai-dalam-kehidupan-sehari-hari-membantu-atau-menggantikan",
  "tiga-pertanyaan-sebelum-membagikan-data",
  "hoaks-atau-fakta-cara-cek-informasi-viral",
  "mengenali-pesan-phishing-dalam-empat-langkah",
  "apa-itu-literasi-digital",
];

const PILLAR_FILTERS = [
  { key: "all", label: "Semua" },
  { key: "digital-ethics", label: "Digital Ethics" },
  { key: "digital-safety", label: "Digital Safety" },
  { key: "digital-skills", label: "Digital Skills" },
  { key: "digital-culture", label: "Digital Culture" },
];

const INITIAL_COUNT = 10;

function normalizePillarKey(raw) {
  const cleaned = String(raw || "")
    .trim()
    .toLowerCase()
    .replace(/[_-]+/g, " ")
    .replace(/\s+/g, " ");

  if (cleaned.includes("ethic") || cleaned.includes("etich")) return "digital-ethics";
  if (cleaned.includes("safety") || cleaned.includes("keamanan")) return "digital-safety";
  if (cleaned.includes("skill") || cleaned.includes("keterampilan")) return "digital-skills";
  if (cleaned.includes("cultur") || cleaned.includes("budaya")) return "digital-culture";
  return cleaned.replace(/\s+/g, "-");
}

function ArtikelPage() {
  const featuredSlider = useRef(null);
  const [selectedPillar, setSelectedPillar] = useState("all");
  const [showAll, setShowAll] = useState(false);

  const { data: ARTICLES, loading, error, reload } = useContentQuery(fetchArticles);
  const { loading: pillarsLoading, error: pillarsError, reload: reloadPillars, getPillar } = useContent();

  const featured = useMemo(() => {
    const picked = FEATURED_SLUGS.map((slug) => ARTICLES.find((item) => item.slug === slug))
      .filter(Boolean)
      .slice(0, 6);

    if (picked.length < 6 && ARTICLES.length > 0) {
      const remaining = ARTICLES.filter((item) => !picked.some((f) => f.slug === item.slug));
      picked.push(...remaining.slice(0, 6 - picked.length));
    }
    return picked;
  }, [ARTICLES]);

  const filteredArticles = useMemo(() => {
    if (selectedPillar === "all") return ARTICLES;
    return ARTICLES.filter((item) => {
      const ctxPillar = getPillar?.(item.pillar);
      const itemKey = normalizePillarKey(ctxPillar?.name || item.pillar);
      return itemKey === selectedPillar;
    });
  }, [ARTICLES, getPillar, selectedPillar]);

  const hasMore = filteredArticles.length > INITIAL_COUNT && !showAll;
  const list = showAll ? filteredArticles : filteredArticles.slice(0, INITIAL_COUNT);

  const slideFeatured = (direction) => {
    const el = featuredSlider.current;
    if (!el) return;
    el.scrollBy({ left: direction * (el.clientWidth * 0.8), behavior: "auto" });
  };

  const handleSelectPillar = (key) => {
    setSelectedPillar(key);
    setShowAll(false);
  };

  if (loading || pillarsLoading || error || pillarsError) {
    return (
      <MainLayout>
        <div className="mx-auto max-w-[720px] px-5 py-24 text-center">
          {error || pillarsError ? (
            <button
              type="button"
              onClick={() => {
                reload();
                reloadPillars();
              }}
              className="rounded-full bg-gradient-to-r from-blue-700 to-sky-600 px-6 py-2.5 text-sm font-semibold text-white transition hover:from-blue-800 hover:to-sky-700"
            >
              Konten gagal dimuat. Coba kembali.
            </button>
          ) : (
            <p className="font-medium text-slate-500">Memuat artikel...</p>
          )}
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      {/* 1. Header & Artikel Pilihan (6 Artikel Gulir Samping, Ukuran Seragam) */}
      <section className="border-b border-slate-100 bg-gradient-to-b from-sky-50/80 via-[#f8faff] to-white pb-4 pt-9 md:pb-5 md:pt-11">
        <div className="mx-auto w-full max-w-[1820px] px-5 sm:px-6">
          <div className="w-full text-left">
            <span className="inline-flex rounded-full bg-gradient-to-r from-blue-600/10 to-sky-500/15 px-3 py-1 text-xs font-semibold text-blue-700">
              Pusat Bacaan
            </span>
            <h1 className="mt-2.5 font-heading text-3xl font-extrabold tracking-tight text-slate-900 md:text-4xl">
              Temukan Artikel Terbaru
            </h1>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-600 sm:text-base">
              Bacaan singkat dan praktis untuk memperkuat literasi digitalmu, dari keamanan akun
              sampai etika bermedia.
            </p>
          </div>

          <div className="mb-4 mt-7 flex items-center justify-between gap-4">
            <div className="flex items-baseline gap-3">
              <h2 className="font-heading text-xl font-extrabold tracking-tight text-slate-900">
                Artikel{" "}
                <em className="bg-gradient-to-r from-blue-700 to-sky-500 bg-clip-text not-italic text-transparent">
                  Pilihan
                </em>
              </h2>
              <span className="text-xs font-medium text-slate-400">
                {featured.length} Artikel Utama
              </span>
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => slideFeatured(-1)}
                aria-label="Geser Artikel Pilihan ke kiri"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-white text-lg text-slate-700 transition hover:border-blue-300 hover:text-blue-600"
              >
                &lsaquo;
              </button>
              <button
                type="button"
                onClick={() => slideFeatured(1)}
                aria-label="Geser Artikel Pilihan ke kanan"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-white text-lg text-slate-700 transition hover:border-blue-300 hover:text-blue-600"
              >
                &rsaquo;
              </button>
            </div>
          </div>

          <div
            ref={featuredSlider}
            className="flex snap-x snap-mandatory items-stretch gap-5 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {featured.map((item) => (
              <ArticleCard
                key={`featured-${item.slug}`}
                item={item}
                className="w-[320px] shrink-0 snap-start sm:w-[340px] lg:w-[350px]"
              />
            ))}
          </div>
        </div>
      </section>

      {/* 2. Artikel untuk Kamu (Grid 5 Kolom ke Bawah, Filter Pill 4 Pilar) */}
      <section className="pb-12 pt-6 md:pb-14 md:pt-7">
        <div className="mx-auto w-full max-w-[1820px] px-5 sm:px-6">
          <div className="mb-6 flex flex-col gap-3.5 border-b border-slate-100 pb-5 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <h2 className="font-heading text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
                Artikel <span className="text-sky-500">untuk Kamu</span>
              </h2>
              <div
                role="tablist"
                aria-label="Filter artikel berdasarkan pilar"
                className="mt-3.5 flex flex-wrap items-center gap-2.5"
              >
                {PILLAR_FILTERS.map((pillar) => {
                  const active = selectedPillar === pillar.key;
                  return (
                    <button
                      key={pillar.key}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => handleSelectPillar(pillar.key)}
                      className={`rounded-full px-5 py-2 font-ui text-sm font-semibold transition-all ${
                        active
                          ? "bg-blue-600 text-white shadow-sm"
                          : "border border-slate-200/90 bg-white text-slate-600 hover:border-blue-300 hover:text-blue-600"
                      }`}
                    >
                      {pillar.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <span className="text-xs font-medium text-slate-400">
              Menampilkan {list.length} dari {filteredArticles.length} artikel
            </span>
          </div>

          {list.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50/60 px-6 py-12 text-center">
              <p className="text-sm font-medium text-slate-600">
                Belum ada artikel untuk kategori ini.
              </p>
              <button
                type="button"
                onClick={() => handleSelectPillar("all")}
                className="mt-4 rounded-full bg-blue-600 px-5 py-2 text-xs font-bold text-white transition hover:bg-blue-700"
              >
                Tampilkan Semua
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
              {list.map((item) => (
                <ArticleCard
                  key={`list-${item.slug}`}
                  item={item}
                  className="w-full"
                />
              ))}
            </div>
          )}

          {hasMore && (
            <div className="mt-9 text-center">
              <button
                type="button"
                onClick={() => setShowAll(true)}
                className="inline-flex items-center justify-center rounded-full bg-gradient-to-r from-blue-700 to-sky-600 px-8 py-3.5 font-ui text-sm font-bold text-white shadow-sm transition hover:from-blue-800 hover:to-sky-700 hover:shadow-md"
              >
                Lihat Lainnya
              </button>
            </div>
          )}
        </div>
      </section>

      {/* 3. CTA (Gradasi Biru) */}
      <section className="bg-gradient-to-br from-blue-800 via-blue-700 to-sky-600 px-5 py-14 sm:py-16">
        <div className="mx-auto max-w-3xl text-center">
          <h2 className="font-heading text-2xl font-extrabold !text-white sm:text-3xl">
            Siap Jadi Pengguna Digital yang Cerdas?
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-blue-50 sm:text-base">
            Lanjutkan dari membaca ke praktik: pelajari materi, selidiki kasus nyata, lalu uji
            pemahamanmu.
          </p>
          <Link
            to="/modul"
            className="mt-8 inline-flex rounded-full bg-white px-8 py-3.5 font-ui text-sm font-bold !text-blue-700 transition hover:bg-sky-50 hover:shadow-lg"
          >
            Mulai Belajar
          </Link>
        </div>
      </section>
    </MainLayout>
  );
}

export default ArtikelPage;