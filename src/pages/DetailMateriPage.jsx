import { useCallback, useEffect, useState, useRef } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import LearnShell from '../components/LearnShell';
import Markdown from '../components/Markdown';
import { useContent } from '../context/ContentContext';
import { fetchMaterial } from '../lib/content';
import { useContentQuery } from '../lib/useContentQuery';

import {
  completeMaterial,
  completeMaterialPart,
  getMaterialParts,
  getRecord,
  saveReflection,
} from '../utils/progressStore';
import { MIN_REFLECTION } from '../utils/rules';
import '../styles/material.css';

// Isi satu bagian materi. Konten kaya memakai markdown, konten otomatis memakai bagian + contoh + ringkasan.
function SectionBody({ content, index, steps }) {
  const last = steps.length - 1;
  const sections = content.sec || [];

  if (index === 0) {
    if (content.introMd) return <Markdown text={content.introMd} />;
    return (
      <div className="space-y-4">
        <p className="text-[15px] leading-7 text-slate-600">{content.intro}</p>
        {content.obj.length > 0 && (
          <div className="rounded-xl border border-sky-100 bg-sky-50 p-5">
            <p className="font-bold text-sky-800">Setelah bagian ini kamu dapat:</p>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-sm leading-relaxed text-slate-600">
              {content.obj.map((o) => (
                <li key={o}>{o}</li>
              ))}
            </ul>
          </div>
        )}
        <p className="text-sm text-slate-400">
          Prasyarat: tidak ada. Cukup kemampuan dasar memakai ponsel.
        </p>
      </div>
    );
  }

  if (index === last) {
    return content.sumMd ? (
      <Markdown text={content.sumMd} />
    ) : (
      <ul className="space-y-2">
        {content.sum.map((item) => (
          <li key={item} className="flex gap-2 text-[15px] leading-7 text-slate-600">
            <span className="font-bold text-sky-600">✓</span>
            {item}
          </li>
        ))}
      </ul>
    );
  }

  const section = sections[index - 1];
  if (section.md) return <Markdown text={section.md} />;

  return (
    <div className="space-y-5">
      {section.parts?.map((part) => (
        <div key={part.heading}>
          <h3 className="mb-2 text-lg font-bold text-slate-800">{part.heading}</h3>
          <p className="text-[15px] leading-7 text-slate-600">{part.text}</p>
        </div>
      ))}
      {section.example && (
        <div className="rounded-xl border border-sky-100 bg-sky-50 p-5">
          <p className="font-bold text-sky-800">Contoh Kasus</p>
          <p className="mt-1 text-sm leading-7 text-slate-600">{section.example}</p>
        </div>
      )}
      {section.summary?.length > 0 && (
        <div className="rounded-xl border border-blue-100 bg-blue-50 p-5">
          <p className="font-bold text-blue-800">Rangkuman</p>
          <ul className="mt-2 space-y-1.5">
            {section.summary.map((item) => (
              <li key={item} className="flex gap-2 text-sm text-slate-600">
                <span className="font-bold text-blue-600">✓</span>
                {item}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

export default function DetailMateriPage({ topic }) {
  return <MaterialLoader key={topic.id} topic={topic} />;
}

function MaterialLoader({ topic }) {
  const fetcher = useCallback(
    () => fetchMaterial(topic.id),
    [topic.id]
  );

  const { data: material, loading, error, reload } =
    useContentQuery(fetcher);

  if (loading || error || !material?.id) {
    return (
      <LearnShell active="topik" title="Materi Pembelajaran">
        <div className="rounded-xl bg-white p-10 text-center">
          {loading ? (
            <p>Memuat materi...</p>
          ) : error ? (
            <button onClick={reload} className="font-semibold text-sky-700">
              {error}
            </button>
          ) : (
            <>
              <p>Materi belum tersedia.</p>
              <Link to={`/modul/${topic.slug}`} className="mt-4 inline-block text-sky-700">
                Kembali ke topik
              </Link>
            </>
          )}
        </div>
      </LearnShell>
    );
  }

  const content = {
    sub: topic.subtitle || material.description || topic.summary,
    intro: material.introduction || topic.introduction || topic.summary,
    introMd: material.introduction_md,
    obj: topic.objectives ?? [],
    sumMd: material.summary_md,
    sum: material.summary ?? [],
    refl: material.reflection_prompt,
    reflectionMin: material.reflection_min_length ?? MIN_REFLECTION,
    sec: (material.sections ?? []).map((section) => ({
      key: section.section_key,
      h: section.title,
      md: section.content_md,
      parts: section.content ?? [],
      example: section.example,
      summary: section.summary ?? [],
    })),
  };

  const steps = [
    'Pengantar',
    ...content.sec.map((section) =>
      section.h.replace(/^Konsep \d+:\s*/, '')
    ),
    'Ringkasan',
  ];

  return (
    <MaterialReader
      key={material.id}
      topic={topic}
      content={content}
      steps={steps}
    />
  );
}

function MaterialReader({ topic, content, steps }) {
  const { materiId } = useParams();
  const navigate = useNavigate();
  const { getPillar } = useContent();
  const pillar = getPillar(topic.pillar);



  const total = steps.length;
  const index = Number(materiId) - 1; // /materi/1 = Pengantar
  const valid = Number.isInteger(index) && index >= 0 && index < total;
  const isLast = index === total - 1;

  const [storageError, setStorageError] = useState('');
  const [readParts, setReadParts] = useState(() => getMaterialParts(topic.slug));
  const [reflection, setReflection] = useState(() => getRecord(topic.slug).m?.refl || '');

  const [saving, setSaving] = useState(false);
  const busy = useRef(false);

  useEffect(() => {
    if (valid) window.scrollTo({ top: 0, behavior: 'instant' });
  }, [index, valid]);

  if (!valid) return <Navigate to={`/modul/${topic.slug}/materi/1`} replace />;

  const reflectionOk = !content.refl || reflection.trim().length >= content.reflectionMin;
  const missing = steps.findIndex((_, i) => i !== total - 1 && !readParts.includes(i));
  const finishedCount = steps.filter((_, i) => readParts.includes(i)).length;
  const mins = Math.max(
    1,
    Math.round(JSON.stringify(content).split(/\s+/).length / 180)
  );

  const goTo = (i) => navigate(`/modul/${topic.slug}/materi/${i + 1}`);

  const handleNext = async () => {
    if (busy.current) return;
    busy.current = true;
    setSaving(true);
    setStorageError('');
    try {
      if (!isLast) {
        const record = await completeMaterialPart(topic.slug, index === 0 ? '@intro' : content.sec[index-1].key);
        setReadParts(record.m.parts);
        goTo(index+1);
      } else if (reflectionOk && missing === -1) {
        await completeMaterial(topic.slug, reflection.trim());
        navigate(`/modul/${topic.slug}`);
      }
    } catch (error) { setStorageError(error.message || 'Progres gagal disimpan.'); }
    finally { busy.current = false; setSaving(false); }
  };
  const onReflectionChange = (value) => { setReflection(value); };
  const saveDraft = async () => {
    try { await saveReflection(topic.slug, reflection); }
    catch (error) { setStorageError(error.message || 'Refleksi gagal disimpan.'); }
  };

  return (
    <LearnShell active="topik" title="Materi Pembelajaran">
      <div className="lt-material">
      <nav className="mb-5 flex flex-wrap items-center gap-2 text-sm" aria-label="Breadcrumb">
        <Link to="/modul" className="font-semibold text-sky-700 hover:text-sky-900">
          Topik
        </Link>
        <span className="text-slate-300">›</span>
        <Link to={`/modul?pilar=${topic.pillar}`} className="text-slate-500 hover:text-sky-700">
          {pillar.name}
        </Link>
        <span className="text-slate-300">›</span>
        <Link to={`/modul/${topic.slug}`} className="text-slate-500 hover:text-sky-700">
          {topic.title}
        </Link>
        <span className="text-slate-300">›</span>
        <span className="font-semibold text-slate-700">Materi</span>
      </nav>

      <div className="lt-material-grid">
        <aside className="lt-material-toc">
          <p className="mb-3 flex items-center gap-2 px-2 font-bold text-slate-800">Daftar materi</p>
          <p className="lt-material-count">{finishedCount} dari {total} bagian selesai</p>
          <progress max={total} value={finishedCount} aria-label="Progres materi" />
          <nav className="space-y-1" aria-label="Bagian materi">
            {steps.map((label, j) => {
              const current = j === index;
              const done = readParts.includes(j);
              return (
                <button
                  key={label}
                  type="button"
                  aria-current={current ? "step" : undefined}
                  disabled={saving}
                  onClick={() => goTo(j)}
                  className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm transition ${
                    current
                      ? 'bg-sky-50 font-semibold text-sky-700'
                      : 'text-slate-500 hover:bg-sky-50/60'
                  }`}
                >
                  <span
                    className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border text-[11px] ${
                      done
                        ? 'border-emerald-500 bg-emerald-500 text-white'
                        : current
                          ? 'border-sky-500'
                          : 'border-slate-300'
                    }`}
                  >
                    {done ? '✓' : ''}
                  </span>
                  <span className="min-w-0 flex-1">
                    {j + 1}. {label}
                  </span>
                </button>
              );
            })}
          </nav>
        </aside>

        <section className="lt-material-paper">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <h2 className="text-xl font-bold leading-snug text-slate-800 sm:text-2xl">
                {topic.title}: {content.sub}
              </h2>
              <p className="mt-1 text-sm text-slate-400">
                Pelajari konsep, contoh, dan istilah penting dalam topik ini.
              </p>
            </div>
            <div className="flex shrink-0 items-center gap-2 rounded-full bg-sky-50 px-4 py-2 text-xs font-semibold text-sky-700">
              <span>±{mins} menit membaca</span>
              <span className="text-sky-300">|</span>
              <span>{total} bagian</span>
            </div>
          </div>

          <hr className="my-6 border-slate-100" />

          <h3 className="mb-4 text-xl font-bold text-slate-800">
            {index + 1}. {steps[index]}
          </h3>

          <div className="lt-material-prose"><SectionBody content={content} index={index} steps={steps} /></div>

          {isLast && content.refl && (
            <div className="mt-8 rounded-xl border border-sky-100 bg-sky-50/60 p-5">
              <label htmlFor="refleksi" className="font-semibold text-slate-800">
                {content.refl}
              </label>
              <textarea
                id="refleksi"
                value={reflection}
                onChange={(e) => onReflectionChange(e.target.value)}
                onBlur={saveDraft}
                disabled={saving}
                rows={4}
                placeholder={`Tulis refleksimu (minimal ${content.reflectionMin} karakter)`}
                className="mt-3 w-full rounded-xl border border-slate-200 bg-white p-3 text-sm text-slate-700 outline-none transition focus:border-sky-400 focus:ring-2 focus:ring-sky-100"
              />
              <p className={`mt-1 text-xs ${reflectionOk ? 'text-emerald-600' : 'text-slate-400'}`}>
                {reflection.trim().length} karakter · {reflectionOk ? 'Refleksi memenuhi syarat.' : `Minimal ${content.reflectionMin} karakter.`}
              </p>
            </div>
          )}

          {isLast && missing !== -1 && <p className="lt-material-notice">Selesaikan bagian sebelumnya terlebih dahulu. <button type="button" onClick={() => goTo(missing)}>Buka bagian yang belum selesai</button>.</p>}
          <hr className="my-6 border-slate-100" />

          {storageError && <p role="alert" className="mb-4 text-sm text-red-700">{storageError}</p>}
          <div className="lt-material-actions">
            <button
              type="button"
              onClick={() => goTo(index - 1)}
              disabled={saving || index === 0}
              className="rounded-xl border border-sky-200 bg-white px-5 py-3 text-sm font-semibold text-sky-700 transition hover:bg-sky-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              ← Sebelumnya
            </button>
            <button
              type="button"
              onClick={handleNext}
              disabled={saving || (isLast && (!reflectionOk || missing !== -1))}
              className="rounded-xl bg-sky-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-sky-700 disabled:cursor-not-allowed disabled:opacity-40"
            >
              {isLast ? 'Selesaikan materi' : 'Selanjutnya'} →
            </button>
          </div>
        </section>
      </div>
      </div>
    </LearnShell>
  );
}