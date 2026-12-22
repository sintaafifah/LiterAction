import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import MainLayout from "../layouts/MainLayout";
import ArticleCard from "../components/ArticleCard";
import ArticleHeroBanner from "../components/ArticleHeroBanner";
import { fetchArticles } from "../lib/content";
import { useContentQuery } from "../lib/useContentQuery";
import { useContent } from "../context/ContentContext";

const PREVIEW_COUNT = 5;
const SLIDER_POOL_COUNT = 10;

function DetailArtikelPage() {
  const { slug } = useParams();
  const relatedSlider = useRef(null);
  const [canScrollPrev, setCanScrollPrev] = useState(false);
  const [canScrollNext, setCanScrollNext] = useState(false);

  const { data: articles, loading, error, reload } = useContentQuery(fetchArticles);
  const {
    getPillar,
    loading: pillarsLoading,
    error: pillarsError,
    reload: reloadPillars,
  } = useContent();
  const article = articles.find((item) =>item.slug === slug);

  const rankedRelated = useMemo(() =>{
    if (!article || articles.length === 0) return [];
    const at = articles.findIndex((item) =>item.slug === article.slug);
    const distance = (i) =>(i - at + articles.length) % articles.length;

    return articles
      .map((item, i) =>({ item, i }))
      .filter(({ item }) =>item.slug !== article.slug)
      .sort(
        (a, b) =>
          Number(b.item.pillar === article.pillar) -
            Number(a.item.pillar === article.pillar) ||
          distance(a.i) - distance(b.i)
      )
      .map(({ item }) =>item);
  }, [articles, article]);

  const sliderArticles = useMemo(
    () =>rankedRelated.slice(0, Math.max(PREVIEW_COUNT, SLIDER_POOL_COUNT)),
    [rankedRelated]
  );

  const updateScrollButtons = useCallback(() =>{
    const el = relatedSlider.current;
    if (!el) {
      setCanScrollPrev(false);
      setCanScrollNext(false);
      return;
    }
    setCanScrollPrev(el.scrollLeft >4);
    setCanScrollNext(el.scrollLeft + el.clientWidth< el.scrollWidth - 4);
  }, []);

  useEffect(() =>{
    const el = relatedSlider.current;
    if (el) el.scrollLeft = 0;
    updateScrollButtons();

    window.addEventListener("resize", updateScrollButtons);
    return () =>window.removeEventListener("resize", updateScrollButtons);
  }, [slug, sliderArticles.length, updateScrollButtons]);

  const slideRelated = (direction) =>{
    const el = relatedSlider.current;
    if (!el) return;
    el.scrollBy({
      left: direction * Math.max(280, el.clientWidth),
      behavior: "auto",
    });
  };

  if (loading || pillarsLoading || error || pillarsError) {
    return (
<MainLayout>
<div className="mx-auto max-w-[820px] px-5 py-24 text-center">
          {error || pillarsError ? (
<button
              type="button"
              onClick={() =>{
                reload();
                reloadPillars();
              }}
            >
              Konten gagal dimuat. Coba kembali.
</button>
          ) : (
<p>Memuat artikel...</p>
          )}
</div>
</MainLayout>
    );
  }

  if (!article) {
    return (
<MainLayout>
<div className="mx-auto max-w-[820px] px-5 py-24 text-center">
<h1 className="font-heading text-2xl font-extrabold text-slate-900">
            Artikel tidak ditemukan
</h1>
<p className="mt-3 text-slate-600">
            Artikel yang kamu cari tidak ada atau sudah dipindahkan.
</p>
<Link
            to="/artikel"
            className="font-ui text-base font-bold text-blue-600 hover:underline"
          >
            Lihat semua artikel
</Link>
</div>
</MainLayout>
    );
  }

  const pillar = getPillar(article.pillar) || {
    name: article.pillar,
    color: "#2563eb",
  };

  return (
<MainLayout>
<div className="px-5 py-10">
<div className="mx-auto w-full max-w-[1380px]">
<nav className="mb-6 text-sm text-slate-500" aria-label="Breadcrumb">
<Link to="/artikel" className="font-ui text-base font-bold text-blue-600 hover:underline">
              Artikel
</Link>
<span className="mx-2">&rsaquo;</span>
<span className="font-semibold text-slate-700">{article.title}</span>
</nav>

<article>
<ArticleHeroBanner
              article={{ ...article, pillar: pillar.name }}
              variant="split"
              className="mb-8"
            />

<div className="lt-article-prose mt-8 space-y-5 text-[17px] leading-[1.85] text-slate-700 md:text-[18px]">
              {article.body.map((block, i) =>{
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
                      {(Array.isArray(block.items) ? block.items : [block.items]).map((item) =>(
<li key={item}>{item}</li>
                      ))}
</ul>
                  );
                }
                return<p key={i}>{block.text}</p>;
              })}
</div>
</article>
</div>

<section className="mx-auto mt-14 max-w-[1380px]">
<div className="mb-4 flex items-center justify-between gap-3">
<h2 className="font-heading text-xl font-extrabold text-slate-900">
              Baca artikel ini<em className="not-italic text-blue-600">juga</em>
</h2>

            {(canScrollPrev || canScrollNext) && (
<div className="flex items-center gap-1.5">
<button
                  type="button"
                  onClick={() =>slideRelated(-1)}
                  disabled={!canScrollPrev}
                  aria-label="Geser artikel terkait ke kiri"
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 bg-white text-base text-slate-700 transition hover:border-blue-300 hover:text-blue-600 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  &lsaquo;
</button>
<button
                  type="button"
                  onClick={() =>slideRelated(1)}
                  disabled={!canScrollNext}
                  aria-label="Geser artikel terkait ke kanan"
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 bg-white text-base text-slate-700 transition hover:border-blue-300 hover:text-blue-600 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  &rsaquo;
</button>
</div>
            )}
</div>

<div
            ref={relatedSlider}
            onScroll={updateScrollButtons}
            className="flex snap-x snap-mandatory items-stretch gap-3.5 overflow-x-auto pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {sliderArticles.map((item) =>(
<ArticleCard
                key={item.slug}
                item={item}
                className="w-[78%] shrink-0 snap-start rounded-[16px] sm:w-[calc((100%-0.875rem)/2)] md:w-[calc((100%-2.625rem)/4)] lg:w-[calc((100%-3.5rem)/5)] [&_h3]:min-h-0 [&_h3]:text-[14px] [&_p]:mt-1 [&_p]:line-clamp-2 [&_p]:min-h-0 [&_p]:text-xs [&>div:last-child]:p-3"
              />
            ))}
</div>

<p className="mt-4">
<Link to="/artikel" className="font-ui text-sm font-bold text-blue-600 hover:underline">
              Lihat semua artikel</Link>
</p>
</section>
</div>
</MainLayout>
  );
}

export default DetailArtikelPage;

