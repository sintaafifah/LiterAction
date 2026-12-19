import { useState } from "react";
import MainLayout from "../layouts/MainLayout";
import { fetchGlossary } from "../lib/content";
import { useContentQuery } from "../lib/useContentQuery";
export default function GlossaryPage() {
  const [query, setQuery] = useState("");
  const { data: glossary, loading, error, reload } = useContentQuery(fetchGlossary);
  const results = glossary.filter(([term, definition]) => `${term} ${definition}`.toLowerCase().includes(query.trim().toLowerCase()));
  return <MainLayout><section className="mx-auto max-w-[720px] px-5 py-12">
    <h1 className="font-heading text-3xl font-bold text-slate-900">Glosarium</h1>
    <p className="mt-3 text-slate-600">Kenali istilah penting dalam literasi digital.</p>
    <label htmlFor="glossary-search" className="mt-6 block font-semibold">Cari istilah</label>
    <input id="glossary-search" type="search" value={query} onChange={e => setQuery(e.target.value)} placeholder="Misalnya phishing" className="mt-2 w-full rounded-full border border-sky-200 px-5 py-3 focus:outline-blue-600" />
    <p className="mt-4 text-sm text-slate-600" aria-live="polite">{loading ? "Memuat glosarium..." : error ? error : `${results.length} istilah ditemukan`}</p>
    <dl className="mt-4 space-y-3">{results.map(([term, definition]) => <div key={term} className="rounded-2xl border border-sky-100 bg-white p-5"><dt className="font-heading font-bold text-blue-700">{term}</dt><dd className="mt-2 leading-relaxed text-slate-700">{definition}</dd></div>)}</dl>
    {error && <button type="button" className="mt-3 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white" onClick={reload}>Coba kembali</button>}{!loading && !error && !results.length && <p className="py-8 text-center text-slate-600">Tidak ada istilah yang sesuai.</p>}
  </section></MainLayout>;
}
