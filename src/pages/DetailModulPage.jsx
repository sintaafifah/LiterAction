import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import LearnShell from '../components/LearnShell';
import { materiData } from '../data/materiData';
import { getPillar } from '../data/topics';
import { getMaterialParts, getRecord, touch } from '../utils/progressStore';
import { topicStatus } from '../utils/rules';

const formatDate = (value) =>
  new Date(value).toLocaleString('id-ID', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });

export default function DetailModulPage({ topic }) {
  const pillar = getPillar(topic.pillar);
  const materials = topic.legacyId ? materiData[topic.legacyId] || [] : [];

  const { record, doneParts } = useMemo(() => {
    touch(topic.slug, 'topic');
    return { record: getRecord(topic.slug), doneParts: getMaterialParts(topic.slug) };
  }, [topic.slug]);

  const status = topicStatus(record, topic.has);
  const pct = status.required ? Math.round((status.finished / status.required) * 100) : 0;
  const attempts = record.a || [];
  const nothingYet = !topic.has.materi && !topic.has.investigasi && !topic.has.kuis;
  const missing = [!topic.has.investigasi && 'investigasi kasus', !topic.has.kuis && 'latihan soal'].filter(Boolean);

  return (
    <LearnShell active="topik" title="Detail Topik">
      <Link
        to="/modul"
        className="mb-5 inline-flex items-center gap-2 text-sm font-semibold text-sky-700 transition hover:text-sky-900"
      >
        ← Kembali ke Daftar Topik
      </Link>

      <section className="mb-8 rounded-[28px] bg-gradient-to-r from-sky-600 to-blue-500 p-7 text-white shadow-lg shadow-sky-100 sm:p-10">
        <span className="inline-block rounded-full bg-white/15 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-sky-50">
          {pillar.name}
        </span>
        <h2 className="mt-4 text-2xl font-bold !text-white sm:text-3xl">{topic.title}</h2>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-sky-50 sm:text-base">{topic.summary}</p>

        {!nothingYet && (
          <div className="mt-6 flex flex-wrap gap-3">
            <div className="rounded-xl border border-white/20 bg-white/15 px-5 py-3">
              <p className="text-2xl font-bold">
                {status.finished}/{status.required}
              </p>
              <p className="text-xs text-sky-100">Aktivitas Selesai</p>
            </div>
            <div className="rounded-xl border border-white/20 bg-white/15 px-5 py-3">
              <p className="text-2xl font-bold">{pct}%</p>
              <p className="text-xs text-sky-100">Progres Topik</p>
            </div>
          </div>
        )}
      </section>

      {nothingYet && (
        <div className="rounded-2xl border border-sky-100 bg-white p-8 text-center shadow-sm">
          <p className="font-semibold text-slate-700">Topik ini segera hadir</p>
          <p className="mt-2 text-sm text-slate-400">
            Materi, investigasi, dan latihan untuk topik ini masih disiapkan.
          </p>
        </div>
      )}

      {topic.has.materi && (
        <section className="mb-9">
          <div className="mb-5">
            <h2 className="text-lg font-bold text-slate-800">1. Materi Pembelajaran</h2>
            <p className="mt-1 text-sm text-slate-400">
              Pelajari materi berikut secara berurutan untuk memahami topik ini.
            </p>
          </div>

          <div className="space-y-4">
            {materials.map((material, index) => {
              const done = doneParts.includes(material.id);
              return (
                <Link
                  key={material.id}
                  to={`/modul/${topic.slug}/materi/${material.id}`}
                  className="flex flex-col gap-4 rounded-2xl border border-sky-100 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:border-sky-300 hover:shadow-md sm:flex-row sm:items-center"
                >
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-sky-50 font-bold text-sky-700">
                    {String(index + 1).padStart(2, '0')}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold uppercase tracking-wide text-sky-600">
                      Materi {index + 1}
                    </p>
                    <h3 className="mt-1 font-bold text-slate-800">{material.title}</h3>
                    <p className="mt-1 text-xs text-slate-400">{material.description}</p>
                  </div>
                  <span
                    className={`rounded-xl px-5 py-2.5 text-center text-sm font-semibold ${
                      done ? 'bg-emerald-50 text-emerald-700' : 'bg-sky-50 text-sky-700'
                    }`}
                  >
                    {done ? '✓ Selesai' : 'Pelajari →'}
                  </span>
                </Link>
              );
            })}
          </div>
        </section>
      )}

      {topic.has.investigasi && (
        <section className="mb-9 rounded-2xl border border-sky-100 bg-gradient-to-r from-sky-50 to-blue-50 p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <span className="text-xs font-bold uppercase tracking-wide text-sky-600">
                2. Investigation Lab
              </span>
              <h3 className="mt-2 text-lg font-bold text-slate-800">Siap Menjadi Detektif Digital?</h3>
              <p className="mt-1 text-sm text-slate-500">
                Periksa bukti pada skenario kasus, lalu tentukan kesimpulanmu.
              </p>
              {status.done.investigasi && (
                <p className="mt-2 text-xs font-semibold text-emerald-600">
                  ✓ Selesai · skor {record.c?.score ?? 0}/100
                </p>
              )}
            </div>
            <Link
              to={`/modul/${topic.slug}/investigasi`}
              className="shrink-0 rounded-xl bg-sky-600 px-5 py-3 text-center text-sm font-semibold !text-white transition hover:bg-sky-700"
            >
              {status.done.investigasi ? 'Ulangi Investigasi' : 'Mulai Investigasi →'}
            </Link>
          </div>
        </section>
      )}

      {topic.has.kuis && (
        <section className="mb-9 rounded-2xl border border-sky-100 bg-white p-6 shadow-sm">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <span className="text-xs font-bold uppercase tracking-wide text-sky-600">3. Latihan Soal</span>
              <h3 className="mt-2 text-lg font-bold text-slate-800">Uji Pemahamanmu</h3>
              <p className="mt-1 text-sm text-slate-500">
                {attempts.length
                  ? `${attempts.length} percobaan · nilai terakhir ${status.latest}% · tertinggi ${status.best}%`
                  : 'Kerjakan latihan untuk menyelesaikan topik ini.'}
              </p>
            </div>
            <Link
              to={`/modul/${topic.slug}/kuis`}
              className="shrink-0 rounded-xl bg-sky-600 px-5 py-3 text-center text-sm font-semibold !text-white transition hover:bg-sky-700"
            >
              {attempts.length ? 'Coba Lagi' : 'Kerjakan Latihan →'}
            </Link>
          </div>

          {attempts.length > 0 && (
            <div className="mt-5 divide-y divide-slate-100 border-t border-slate-100">
              {[...attempts].reverse().map((attempt) => (
                <Link
                  key={attempt.id}
                  to={`/modul/${topic.slug}/hasil/${attempt.id}`}
                  className="flex items-center justify-between gap-3 py-3 text-sm hover:text-sky-700"
                >
                  <span className="text-slate-500">
                    Percobaan {attempt.n} · {formatDate(attempt.at)}
                  </span>
                  <span className="font-bold text-sky-700">
                    {attempt.score.pct}% {attempt.score.passed ? '· Lulus' : ''}
                  </span>
                </Link>
              ))}
            </div>
          )}
        </section>
      )}

      {!nothingYet && missing.length > 0 && (
        <p className="mb-9 rounded-xl bg-slate-100 px-4 py-3 text-sm text-slate-500">
          {missing.join(' dan ').replace(/^./, (c) => c.toUpperCase())} untuk topik ini sedang disiapkan.
        </p>
      )}
    </LearnShell>
  );
}