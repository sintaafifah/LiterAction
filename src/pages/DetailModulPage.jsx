import { useEffect } from 'react';
import '../styles/topics.css';
import { Link } from 'react-router-dom';
import LearnShell from '../components/LearnShell';
import { isAvailable } from '../data/topics';
import { useContent } from '../context/ContentContext';
import { activityTotal, getMaterialSteps } from '../data/topicContent';
import { getMaterialParts, getRecord, touch } from '../utils/progressStore';
import { topicStatus } from '../utils/rules';

const formatDate = (value) =>
  new Date(value).toLocaleString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

const Chip = ({ tone = 'none', children }) => {
  const tones = {
    ok: 'bg-emerald-50 text-emerald-700',
    wa: 'bg-amber-50 text-amber-700',
    none: 'bg-slate-100 text-slate-500',
  };
  return (
    <span className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold ${tones[tone]}`}>
      {children}
    </span>
  );
};

export default function DetailModulPage({ topic }) {
  const { getPillar, topicsOfPillar } = useContent(); const pillar = getPillar(topic.pillar);
  const content = {
    sub: topic.subtitle || topic.summary,
    intro: topic.introduction || topic.summary,
    obj: topic.objectives ?? [],
    min: topic.duration || '-',
  };
  const steps = topic.has.materi ? getMaterialSteps(topic) : [];

  const record = getRecord(topic.slug);
  const readParts = getMaterialParts(topic.slug);

  useEffect(() => {
  if (isAvailable(topic)) touch(topic.slug, 'topic');
}, [topic]);

  const status = topicStatus(record, topic.has);
  const attempts = record.a || [];
  const total = activityTotal(topic);
  const pct = status.required ? Math.round((status.finished / status.required) * 100) : 0;
  const nothingYet = !isAvailable(topic);
  const others = topicsOfPillar(topic.pillar).filter((x) => x.slug !== topic.slug && isAvailable(x));

  const unreadIndex = steps.findIndex((_, i) => !readParts.includes(i));
  const materialIndex = status.done.materi ? 0 : unreadIndex < 0 ? Math.max(0, steps.length - 1) : unreadIndex;
  const caseStarted = Boolean(record.caseDraft?.stage || record.caseDraft?.seen?.length || (Array.isArray(record.caseDraft?.answers) && record.caseDraft.answers.some(Number.isInteger)));
  const quizStarted = Boolean(Object.keys(record.quizDraft?.answers || {}).length);

  // Aktivitas berurutan: Materi -> Investigasi Kasus -> Latihan Soal.
  const rows = [
    {
      key: 'materi',
      enabled: topic.has.materi,
      title: 'Materi',
      desc: 'Pelajari konsep, contoh, dan istilah penting.',
      img: '/images/step-materi.webp',
      done: status.done.materi,
      doneLabel: 'Selesai',
      todoLabel: readParts.length ? `${readParts.length} bagian dibaca` : 'Belum dibaca',
      to: `/modul/${topic.slug}/materi/${materialIndex + 1}`,
      start: readParts.length ? 'Lanjutkan' : 'Baca materi',
      again: 'Baca ulang',
    },
    {
      key: 'investigasi',
      enabled: topic.has.investigasi,
      title: 'Investigasi Kasus',
      desc: 'Periksa bukti, analisis, dan buat laporan akhir untuk menemukan solusi yang tepat.',
      img: '/images/step-investigasi.webp',
      done: status.done.investigasi,
      doneLabel: 'Selesai',
      todoLabel: caseStarted ? 'Sedang dikerjakan' : 'Belum dimulai',
      to: `/modul/${topic.slug}/investigasi`,
      start: caseStarted ? 'Lanjutkan investigasi' : 'Mulai investigasi',
      again: 'Ulangi investigasi',
    },
    {
      key: 'kuis',
      enabled: topic.has.kuis,
      title: 'Latihan Soal',
      desc: 'Uji pemahamanmu dan lihat pembahasannya.',
      img: '/images/step-latihan.webp',
      done: status.done.kuis,
      doneLabel: `${attempts.length} percobaan${status.best !== null ? ` · terbaik ${status.best}%` : ''}`,
      todoLabel: quizStarted ? 'Sedang dikerjakan' : 'Belum dikerjakan',
      to: `/modul/${topic.slug}/kuis`,
      start: quizStarted ? 'Lanjutkan latihan' : 'Kerjakan latihan',
      again: quizStarted ? 'Lanjutkan latihan' : 'Coba lagi',
    },
  ];
  const nextKey = rows.find((r) => r.enabled && !r.done)?.key;

  return (
    <LearnShell active="topik" title="Detail Topik">
      <div className="lt-topic-detail">
      <nav className="mb-5 flex flex-wrap items-center gap-2 text-sm" aria-label="Breadcrumb">
        <Link to="/modul" className="font-semibold text-sky-700 hover:text-sky-900">
          Topik
        </Link>
        <span className="text-slate-300">›</span>
        <Link to={`/modul?pilar=${topic.pillar}`} className="text-slate-500 hover:text-sky-700">
          {pillar.name}
        </Link>
        <span className="text-slate-300">›</span>
        <span className="font-semibold text-slate-700">{topic.title}</span>
      </nav>

      <span
        className="inline-block rounded-full px-3 py-1 text-xs font-bold"
        style={{ backgroundColor: `${pillar.color}1a`, color: pillar.color }}
      >
        {pillar.name}
      </span>

      <section className="mt-4 grid items-center gap-6 md:grid-cols-[1fr_220px]">
        <div>
          <h2 className="text-2xl font-bold leading-snug text-slate-800 sm:text-3xl">
            {topic.title}: {content.sub}
          </h2>
          <p className="mt-3 text-sm leading-7 text-slate-600 sm:text-base">{content.intro}</p>
        </div>
        <img
          src="/images/hero-mascot.webp"
          alt=""
          className="mx-auto hidden h-44 object-contain md:block"
        />
      </section>

      {nothingYet ? (
        <div className="mt-8 rounded-2xl border border-sky-100 bg-white p-8 text-center ">
          <p className="font-semibold text-slate-700">Topik ini segera hadir</p>
          <p className="mt-2 text-sm text-slate-400">
            Materi, investigasi, dan latihan untuk topik ini masih disiapkan.
          </p>
          <Link
            to={`/modul?pilar=${topic.pillar}`}
            className="mt-5 inline-block rounded-xl bg-primary px-5 py-3 text-sm font-semibold !text-white hover:bg-primary-dark"
          >
            Lihat topik lain di {pillar.name}
          </Link>
        </div>
      ) : (
        <>
          {content.obj.length > 0 && (
            <section className="mt-8 rounded-2xl border border-sky-100 bg-white p-6 ">
              <h3 className="text-lg font-bold text-slate-800">Tujuan Pembelajaran</h3>
              <ul className="mt-3 space-y-2">
                {content.obj.map((item) => (
                  <li key={item} className="flex gap-2 text-sm leading-relaxed text-slate-600">
                    <span className="font-bold text-sky-600">✓</span>
                    {item}
                  </li>
                ))}
              </ul>
            </section>
          )}

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div className="rounded-2xl border border-sky-100 bg-white p-4 ">
              <p className="text-xs text-slate-400">Estimasi waktu</p>
              <p className="mt-1 font-bold text-slate-800">{content.min}</p>
            </div>
            <div className="rounded-2xl border border-sky-100 bg-white p-4 ">
              <p className="text-xs text-slate-400">Aktivitas tersedia</p>
              <p className="mt-1 font-bold text-slate-800">{total} aktivitas</p>
            </div>
          </div>

          <section className="mt-9">
            <h3 className="text-lg font-bold text-slate-800">Aktivitas Pembelajaran</h3>
            <p className="mt-1 text-sm text-slate-400">
              Pilih aktivitas sesuai kebutuhanmu. Disarankan mengikuti urutan berikut.
            </p>

            <div className="lt-timeline mt-5 space-y-4">
              {rows.map((row, index) => (
                <div key={row.key} className="lt-timeline-row flex gap-4">
                  <span
                    className={`mt-5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-bold ${
                      row.done
                        ? 'bg-emerald-500 text-white'
                        : row.enabled
                          ? 'bg-sky-100 text-sky-700'
                          : 'bg-slate-100 text-slate-400'
                    }`}
                  >
                    {row.done ? '✓' : index + 1}
                  </span>

                  <div
                    className={`min-w-0 flex-1 rounded-2xl border bg-white p-5  ${
                      row.key === nextKey ? 'border-sky-300' : 'border-sky-100'
                    } ${row.enabled ? '' : 'opacity-60'}`}
                  >
                    <div className="flex flex-col gap-4 lg:flex-row lg:items-center">
                      <img src={row.img} alt="" className="h-14 w-14 shrink-0 object-contain" />
                      <div className="min-w-0 flex-1">
                        <h4 className="font-bold text-slate-800">{row.title}</h4>
                        <p className="mt-1 text-sm text-slate-500">{row.desc}</p>
                      </div>

                      {row.enabled ? (
                        <>
                          <Chip tone={row.done ? 'ok' : 'none'}>
                            {row.done ? `✓ ${row.doneLabel}` : row.todoLabel}
                          </Chip>
                          <Link
                            to={row.to}
                            className={`shrink-0 rounded-xl px-5 py-2.5 text-center text-sm font-semibold transition ${
                              row.key === nextKey
                                ? 'bg-primary !text-white hover:bg-primary-dark'
                                : 'border border-sky-200 bg-white text-sky-700 hover:bg-sky-50'
                            }`}
                          >
                            {row.done ? row.again : row.start} →
                          </Link>
                        </>
                      ) : (
                        <Chip>Segera hadir</Chip>
                      )}
                    </div>

                    {row.key === 'materi' && row.enabled && steps.length > 0 && (
                      <div className="mt-5 border-t border-slate-100 pt-4">
                        <p className="text-sm font-bold text-slate-700">Struktur Materi</p>
                        <div className="mt-2 grid gap-1 sm:grid-cols-2">
                          {steps.map((label, j) => (
                            <Link
                              key={label}
                              to={`/modul/${topic.slug}/materi/${j + 1}`}
                              className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-slate-600 transition hover:bg-sky-50 hover:text-sky-700"
                            >
                              <span className="text-xs">{readParts.includes(j) || row.done ? '✓' : '·'}</span>
                              <span className="min-w-0 flex-1 truncate">
                                {j + 1}. {label}
                              </span>
                              <span className="text-slate-300">›</span>
                            </Link>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="mt-9 flex flex-col gap-4 rounded-2xl border border-sky-100 bg-white p-6  sm:flex-row sm:items-center">
            
            <div className="sm:w-56">
              <p className="font-bold text-slate-800">Progres Topik</p>
              <p className="mt-1 text-sm text-slate-500">
                {status.state === 'done'
                  ? 'Semua aktivitas sudah selesai. Kerja bagus!'
                  : 'Selesaikan semua aktivitas yang tersedia untuk menuntaskan topik ini.'}
              </p>
            </div>
            <div className="min-w-0 flex-1">
              <div
                className="h-2.5 overflow-hidden rounded-full bg-slate-100"
                role="progressbar"
                aria-valuenow={pct}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label="Progres topik"
              >
                <div
                  className="h-full rounded-full bg-sky-500 transition-all duration-500"
                  style={{ width: `${pct}%` }}
                />
              </div>
              <p className="mt-2 text-xs text-slate-400">
                {status.finished} dari {status.required} aktivitas selesai
              </p>
            </div>
            <p className="text-2xl font-bold text-sky-700">{pct}%</p>
          </section>

          {attempts.length > 0 && (
            <section className="mt-6 rounded-2xl border border-sky-100 bg-white p-6 ">
              <h3 className="font-bold text-slate-800">Riwayat latihan</h3>
              <div className="mt-3 overflow-x-auto">
                <table className="w-full min-w-[420px] text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-100 text-xs uppercase tracking-wide text-slate-400">
                      <th className="py-2 pr-3">Ke</th>
                      <th className="py-2 pr-3">Waktu</th>
                      <th className="py-2 pr-3">Nilai</th>
                      <th className="py-2 pr-3">Status</th>
                      <th className="py-2" />
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50 text-slate-600">
                    {attempts.map((attempt) => (
                      <tr key={attempt.id}>
                        <td className="py-3 pr-3">{attempt.n}</td>
                        <td className="py-3 pr-3">{formatDate(attempt.at)}</td>
                        <td className="py-3 pr-3 font-semibold text-sky-700">{attempt.score.pct}%</td>
                        <td className="py-3 pr-3">
                          {attempt.score.passed ? 'Lulus' : 'Perlu ditinjau'}
                        </td>
                        <td className="py-3 text-right">
                          <Link
                            to={`/modul/${topic.slug}/hasil/${attempt.id}`}
                            className="rounded-lg border border-sky-200 px-3 py-1.5 text-xs font-semibold text-sky-700 hover:bg-sky-50"
                          >
                            Tinjau
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}
        </>
      )}

      {others.length > 0 && (
        <section className="mt-10">
          <h3 className="mb-4 text-lg font-bold text-slate-800">Topik Lain di {pillar.name}</h3>
          <div className="grid gap-4 sm:grid-cols-2">
            {others.slice(0, 4).map((item) => (
              <Link
                key={item.slug}
                to={`/modul/${item.slug}`}
                className="rounded-2xl border border-sky-100 bg-white p-5  transition  hover:border-sky-300 "
              >
                <h4 className="font-bold text-slate-800">{item.title}</h4>
                <p className="mt-1 text-sm text-slate-500">{item.summary}</p>
              </Link>
            ))}
          </div>
        </section>
      )}
      </div>
    </LearnShell>
  );
}