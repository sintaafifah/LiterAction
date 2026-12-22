import { PILLAR_COVER } from "../data/artikelData";
import { useContent } from "../context/ContentContext";
import { resolvePillar } from "../lib/pillarMeta";

export default function ArticleHeroBanner({
  article,
  className = "",
  variant = "split",
}) {
  const { getPillar } = useContent();
  if (!article) return null;

  const pillar = resolvePillar(article.pillar, getPillar?.(article.pillar));
  const coverSrc =
    article.cover ||
    PILLAR_COVER?.[pillar.key] ||
    PILLAR_COVER?.[article.pillar] ||
    "";
  const minutes = Number(article.minutes) || 0;

  if (variant === "card") {
    return (
      <figure
        className={`mx-auto w-full max-w-[640px] overflow-hidden rounded-[20px] border border-slate-200/90 bg-white shadow-sm ${className}`}
      >
        <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#f3f7fc]">
          {coverSrc ? (
            <img
              src={coverSrc}
              alt={article.title || pillar.name}
              loading="eager"
              decoding="async"
              className="block h-full w-full object-cover object-center"
            />
          ) : null}
        </div>
        <figcaption
          className="w-full px-4 py-1.5 font-ui text-xs font-bold leading-snug tracking-wide text-white normal-case"
          style={{ backgroundColor: pillar.color }}
        >
          {pillar.name}
        </figcaption>
      </figure>
    );
  }

  return (
    <section
      className={`overflow-hidden rounded-[24px] border border-slate-200/90 bg-white shadow-sm ${className}`}
    >
      <div className="flex flex-col md:flex-row md:items-stretch">
        <div className="w-full md:w-[300px] md:shrink-0 lg:w-[340px]">
          <figure className="h-full bg-[#f3f7fc]">
            <div className="relative aspect-[16/10] w-full overflow-hidden md:h-full md:min-h-[220px]">
              {coverSrc ? (
                <img
                  src={coverSrc}
                  alt={article.title || pillar.name}
                  loading="eager"
                  decoding="async"
                  className="block h-full w-full object-cover object-center"
                />
              ) : null}
            </div>
          </figure>
        </div>

        <div className="flex min-w-0 flex-1 flex-col p-5 sm:p-6 md:p-7 lg:p-8">
          <div className="my-auto py-2">
            <h1 className="font-heading text-3xl font-extrabold leading-tight tracking-tight text-slate-900 sm:text-4xl lg:text-[42px]">
              {article.title}
            </h1>
            {article.excerpt ? (
              <p className="mt-3.5 text-base leading-relaxed text-slate-600 sm:text-lg">
                {article.excerpt}
              </p>
            ) : null}
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
            <span
              className="inline-flex items-center rounded-full px-3.5 py-1.5 font-ui text-xs font-bold tracking-wide text-white normal-case"
              style={{ backgroundColor: pillar.color }}
            >
              {pillar.name}
            </span>

            {minutes > 0 ? (
              <span className="rounded-full bg-sky-50 px-4 py-1.5 text-sm font-bold text-blue-700">
                {minutes} menit baca
              </span>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
}
