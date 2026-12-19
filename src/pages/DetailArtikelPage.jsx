import { Link, useParams } from "react-router-dom";
import MainLayout from "../layouts/MainLayout";
import ArticleCard from "../components/ArticleCard";
import { PILLAR_COVER } from "../data/artikelData";
import { fetchArticles } from "../lib/content";
import { useContentQuery } from "../lib/useContentQuery";
import { useContent } from "../context/ContentContext";

function DetailArtikelPage() {
  const { slug } = useParams();
  const { data: articles, loading, error, reload } = useContentQuery(fetchArticles);
  const { getPillar, loading: pillarsLoading, error: pillarsError, reload: reloadPillars } = useContent();
  const article = articles.find((item) => item.slug === slug);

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

  if (!article) {
    return (
      <MainLayout>
        <div className="mx-auto max-w-[720px] px-5 py-24 text-center">
          <h1 className="font-heading text-2xl font-extrabold text-slate-900">
            Artikel tidak ditemukan
          </h1>
          <p className="mt-3 text-slate-600">
            Artikel yang kamu cari tidak ada atau sudah dipindahkan.
          </p>
          <Link
            to="/artikel"
            className="mt-6 inline-flex rounded-full bg-blue-600 px-6 py-3 font-ui text-sm font-bold !text-white hover:bg-blue-700"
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
  const at = articles.findIndex((item) => item.slug === article.slug);
  const distance = (i) => (i - at + articles.length) % articles.length;
  const related = articles.map((item, i) => ({ item, i }))
    .filter(({ item }) => item.slug !== article.slug)
    .sort((a, b) =>
      Number(b.item.pillar === article.pillar) -
      Number(a.item.pillar === article.pillar) ||
      distance(a.i) - distance(b.i)
    )
    .slice(0, 3)
    .map(({ item }) => item);

  return (
    <MainLayout>
      <div className="px-5 py-10">
        <div className="mx-auto max-w-[720px]">
          <nav className="mb-6 text-sm text-slate-500" aria-label="Breadcrumb">
            <Link to="/artikel" className="font-semibold text-blue-600 hover:text-blue-800">
              Artikel
            </Link>
            <span className="mx-2">›</span>
            <span className="font-semibold text-slate-700">{article.title}</span>
          </nav>

          <article>
            <div className="relative mb-6 overflow-hidden rounded-[22px] bg-sky-50">
              <img
                src={article.cover || PILLAR_COVER[article.pillar]}
                alt=""
                className="aspect-[16/9] w-full object-contain"
              />
              <span
                className="absolute left-4 top-4 rounded-full bg-white px-3 py-1 text-xs font-bold "
                style={{ color: pillar.color }}
              >
                {pillar.name}
              </span>
            </div>

            <span className="inline-block rounded-full bg-sky-50 px-3 py-1 text-xs font-bold text-blue-700">
              {article.minutes} menit baca
            </span>

            <h1 className="mt-3 font-heading text-3xl font-extrabold leading-tight text-slate-900 md:text-4xl">
              {article.title}
            </h1>
            <p className="mt-4 text-lg leading-relaxed text-slate-600">{article.excerpt}</p>

            <div className="lt-article-prose mt-8 space-y-5 text-base leading-[1.8] text-slate-700">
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
                      {(Array.isArray(block.items) ? block.items : [block.items]).map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  );
                }
                return <p key={i}>{block.text}</p>;
              })}
            </div>
          </article>
        </div>

        <section className="mx-auto mt-14 max-w-[1080px]">
          <h2 className="mb-6 font-heading text-2xl font-extrabold text-slate-900">
            Baca artikel ini <em className="not-italic text-blue-600">juga</em>
          </h2>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((item) => <ArticleCard key={item.slug} item={item} />)}
          </div>
          <p className="mt-6">
            <Link to="/artikel" className="font-ui text-sm font-bold text-blue-600">
              Lihat semua artikel →
            </Link>
          </p>
        </section>
      </div>
    </MainLayout>
  );
}

export default DetailArtikelPage;