import { Link } from "react-router-dom";
import { PILLAR_COVER } from "../data/artikelData";
import { useContent } from "../context/ContentContext";

export default function ArticleCard({ item, className = "" }) {
  const { getPillar } = useContent();
  const pillar = getPillar(item.pillar) || {
    name: item.pillar,
    color: "#2563eb",
  };
  return (
    <Link
      to={`/artikel/${item.slug}`}
      className={`group flex flex-col overflow-hidden rounded-[22px] border-2 border-sky-100 bg-white  transition  hover:border-sky-300  ${className}`}
    >
      <div className="relative h-40 overflow-hidden bg-sky-50">
        <img
          src={item.cover || PILLAR_COVER[item.pillar]}
          alt=""
          loading="lazy"
          className="h-full w-full object-cover "
        />
        <span
          className="absolute left-3 top-3 rounded-full bg-white px-3 py-1 text-[11px] font-bold "
          style={{ color: pillar.color }}
        >
          {pillar.name}
        </span>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <span className="mb-2 text-xs font-semibold text-slate-400">{item.minutes} menit baca</span>
        <h3 className="font-heading text-lg font-bold leading-snug text-slate-900 transition group-hover:text-blue-600">
          {item.title}
        </h3>
        <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-600">{item.excerpt}</p>
        <span className="mt-4 font-ui text-sm font-bold text-blue-600">Baca artikel ›</span>
      </div>
    </Link>
  );
}

