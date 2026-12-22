import { Link } from "react-router-dom";
import { PILLAR_COVER } from "../data/artikelData";
import { useContent } from "../context/ContentContext";

export const PILLAR_META = {
  "digital-ethics": { label: "Digital Ethics", color: "#be185d" },
  "digital-safety": { label: "Digital Safety", color: "#15803d" },
  "digital-skills": { label: "Digital Skills", color: "#6d28d9" },
  "digital-culture": { label: "Digital Culture", color: "#0284c7" },
};

export const PILLAR_LIST = [
  { key: "digital-ethics", ...PILLAR_META["digital-ethics"] },
  { key: "digital-safety", ...PILLAR_META["digital-safety"] },
  { key: "digital-skills", ...PILLAR_META["digital-skills"] },
  { key: "digital-culture", ...PILLAR_META["digital-culture"] },
];

export function normalizePillarKey(raw) {
  const cleaned = String(raw || "")
    .trim()
    .toLowerCase()
    .replace(/[_-]+/g, " ")
    .replace(/\s+/g, " ");

  if (cleaned.includes("ethic") || cleaned.includes("etic")) return "digital-ethics";
  if (cleaned.includes("safety") || cleaned.includes("keamanan")) return "digital-safety";
  if (cleaned.includes("skill") || cleaned.includes("keterampilan")) return "digital-skills";
  if (cleaned.includes("cultur") || cleaned.includes("budaya")) return "digital-culture";
  return cleaned.replace(/\s+/g, "-");
}

export function resolvePillar(rawPillar, contextPillar) {
  const key = normalizePillarKey(contextPillar?.name || contextPillar?.slug || rawPillar);
  const preset = PILLAR_META[key];

  return {
    key,
    name: preset?.label || contextPillar?.name || rawPillar || "Literasi Digital",
    color: preset?.color || contextPillar?.color || "#2563eb",
  };
}

export default function ArticleCard({ item, className = "" }) {
  const { getPillar } = useContent();
  const contextPillar =
    getPillar?.(item.pillar) || getPillar?.(normalizePillarKey(item.pillar));
  const pillar = resolvePillar(item.pillar, contextPillar);

  const coverSrc =
    item.cover ||
    PILLAR_COVER?.[pillar.key] ||
    PILLAR_COVER?.[item.pillar] ||
    "";

  const minutes = Number(item.minutes) || 0;

  return (
    <Link
      to={`/artikel/${item.slug}`}
      className={`group flex h-full min-w-0 flex-col overflow-hidden rounded-[20px] border border-slate-200/90 bg-white transition-all duration-200 hover:-translate-y-0.5 hover:border-blue-300 hover:shadow-[0_12px_28px_-14px_rgba(37,99,235,0.22)] ${className}`}
    >
      <div className="relative aspect-[16/10] w-full shrink-0 overflow-hidden bg-[#f3f7fc]">
        {coverSrc ? (
          <img
            src={coverSrc}
            alt={item.title || pillar.name}
            loading="lazy"
            decoding="async"
            className="block h-full w-full object-cover object-center transition-transform duration-300 group-hover:scale-[1.03]"
          />
        ) : null}
      </div>

      <div
        className="shrink-0 px-4 py-2 font-ui text-xs font-bold tracking-wide text-white normal-case"
        style={{ backgroundColor: pillar.color }}
      >
        {pillar.name}
      </div>

      <div className="flex flex-1 flex-col p-5">
        <h3 className="line-clamp-2 min-h-[2.85rem] font-heading text-[17px] font-bold leading-snug text-slate-900 transition-colors group-hover:text-blue-600">
          {item.title}
        </h3>
        <p className="mt-2 line-clamp-3 min-h-[4.25rem] flex-1 text-sm leading-relaxed text-slate-600">
          {item.excerpt}
        </p>

        <div className="mt-4 flex items-center justify-between gap-2 pt-1">
          {minutes > 0 ? (
            <span className="rounded-full bg-sky-50 px-3 py-1 text-sm font-semibold text-blue-700">
              {minutes} menit baca
            </span>
          ) : (
            <span />
          )}
          <span className="font-ui text-sm font-bold text-blue-700">
            Baca artikel{" "}
            <span className="transition-transform group-hover:translate-x-0.5">
              &rsaquo;
            </span>
          </span>
        </div>
      </div>
    </Link>
  );
}