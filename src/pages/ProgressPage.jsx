import { useState } from 'react';
import { Link } from 'react-router-dom';
import AssessmentPanel from '../components/AssessmentPanel';
import LearnShell from '../components/LearnShell';
import { isAvailable } from '../data/topics';
import { useContent } from '../context/ContentContext';
import { getLast, getRecords, resetAll } from '../utils/progressStore';
import '../styles/progress.css';
import { getMaterialSteps } from '../data/topicContent';
import { PASS_SCORE, overallProgress, pillarProgress, topicStatus } from '../utils/rules';

const formatDate = (value) =>
  new Date(value).toLocaleString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

const feedbackFor = (pct) =>
  pct >= PASS_SCORE
    ? 'Hebat! Kamu sudah memahami materi dengan baik. Pertahankan!'
    : pct >= PASS_SCORE - 15
      ? 'Bagus! Masih ada beberapa hal yang perlu kamu pelajari kembali.'
      : 'Jangan menyerah! Pelajari kembali materi dan coba latihan sekali lagi.';

const STATE_LABEL = { none: 'Belum dimulai', prog: 'Sedang dipelajari', done: 'Selesai' };
const STATE_STYLE = {
  none: 'bg-slate-100 text-slate-500',
  prog: 'bg-amber-50 text-amber-700',
  done: 'bg-emerald-50 text-emerald-700',
};

export default function ProgressPage() {
  const {pillars:PILLARS,topics:TOPICS,getPillar,getTopic} = useContent();
  const [resetting,setResetting] = useState(false);
  const [records, setRecords] = useState(() => getRecords());
  const [filter, setFilter] = useState('semua');
  const [showAll, setShowAll] = useState(false);
  const [resetError, setResetError] = useState('');
  const [last, setLast] = useState(() => getLast());

  const overall = overallProgress(PILLARS, TOPICS, records);
  const byPillar = pillarProgress(PILLARS, TOPICS, records);
  const available = TOPICS.filter(isAvailable);

  const rows = available.map((topic) => ({
    topic,
    record: records[topic.slug] || { m: null, c: null, a: [] },
    status: topicStatus(records[topic.slug], topic.has),
  }));

  const materiDone = rows.filter((r) => r.status.done.materi).length;
  const investigasiDone = rows.filter((r) => r.status.done.investigasi).length;
  const attemptsAll = rows.flatMap(({ topic, record }) =>
    (record.a || []).map((a) => ({ topic, attempt: a }))
  );
  const averageScore = attemptsAll.length
    ? Math.round(attemptsAll.reduce((n, x) => n + x.attempt.score.pct, 0) / attemptsAll.length)
    : null;
  const passedTopics = rows.filter((r) => r.status.passed).length;

  // Riwayat gabungan berdasarkan penyelesaian aktivitas.
  const history = [
    ...rows.filter(({ record }) => record.m?.done).map(({ topic, record }) => ({
      key: `${topic.slug}-m`, kind: 'materi', topic, at: record.m.at || 0,
      pct: null, label: 'Materi selesai', to: `/modul/${topic.slug}/materi/1`, passed: null,
    })),
    ...attemptsAll.map(({ topic, attempt }) => ({
      key: `${topic.slug}-a-${attempt.id}`,
      kind: 'kuis',
      topic,
      at: attempt.at,
      pct: attempt.score.pct,
      label: `Latihan Soal · percobaan ${attempt.n}`,
      to: `/modul/${topic.slug}/hasil/${attempt.id}`,
      passed: attempt.score.passed,
    })),
    ...rows
      .filter(({ record }) => record.c?.done)
      .map(({ topic, record }) => ({
        key: `${topic.slug}-c`,
        kind: 'investigasi',
        topic,
        at: record.c.at || 0,
        pct: record.c.score ?? 0,
        label: 'Investigasi Kasus',
        to: `/modul/${topic.slug}/investigasi`,
        passed: null,
      })),
  ].sort((a, b) => b.at - a.at);
  const filteredHistory = history.filter((h) => filter === 'semua' || h.kind === filter);
  const visibleHistory = showAll ? filteredHistory : filteredHistory.slice(0, 5);

  // Lencana sama seperti di prototipe: Pembaca, Penyelidik, Lulus Latihan.
  const badges = [
    { name: 'Pembaca', got: materiDone > 0 },
    { name: 'Penyelidik', got: investigasiDone > 0 },
    { name: 'Lulus Latihan', got: passedTopics > 0 },
  ];
  const badgeCount = badges.filter((b) => b.got).length;

  // Lanjutkan belajar: topik terakhir dibuka, atau topik pertama yang tersedia.
  const lastTopic = last ? getTopic(last.slug) : null;
  const resumeTopic = lastTopic && isAvailable(lastTopic) ? lastTopic : available[0] || null;
  const resumeStatus = resumeTopic
    ? topicStatus(records[resumeTopic.slug], resumeTopic.has)
    : null;
  const resumeRecord = resumeTopic ? records[resumeTopic.slug] || {} : {};
  const lastActivity = last?.act === 'kasus' ? 'investigasi' : last?.act;
  const nextActivity = resumeTopic && [lastActivity, 'materi', 'investigasi', 'kuis']
    .find((kind) => resumeTopic.has[kind] && !resumeStatus.done[kind]);
  let resumeTo = resumeTopic ? `/modul/${resumeTopic.slug}` : '/modul';
  if (nextActivity === 'materi') {
    const steps = getMaterialSteps(resumeTopic);
    const index = steps.findIndex((_, i) => !(resumeRecord.m?.parts || []).includes(i));
    resumeTo += `/materi/${index < 0 ? 1 : index + 1}`;
  } else if (nextActivity) {
    resumeTo += `/${nextActivity}`;
  }
  const ACTIVITY_NAME = { topic: 'Topik', materi: 'Materi', kasus: 'Investigasi Kasus', kuis: 'Latihan Soal' };

  const handleReset = async () => {
    if (resetting) return;
    const ok = window.confirm(
      'Hapus seluruh progres dan riwayat belajar pada akun ini? Tindakan ini tidak dapat dibatalkan.'
    );
    if (!ok) return;
    try {
      setResetting(true);
      await resetAll();
      setRecords(getRecords());
      setLast(getLast());
      setFilter('semua');
      setShowAll(false);
      setResetError('');
    } catch {
      setResetError('Progres tidak dapat dihapus. Silakan coba lagi.');
    } finally { setResetting(false); }
  };

  return (
    <LearnShell active="progres" title="Progres & Riwayat Belajar">
      <div className="lt-progress">
      <p className="-mt-4 mb-6 text-sm text-slate-500">
        Pantau perkembangan, hasil latihan, dan pembahasan dari semua topik yang sudah kamu kerjakan.
      </p>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-sky-100 bg-white p-5 ">
          <p className="text-sm text-slate-500">Topik Selesai</p>
          <p className="mt-2 text-3xl font-bold text-blue-700">
            {overall.done}
            <span className="text-base font-semibold text-slate-500"> / {overall.total}</span>
          </p>
          <p className="mt-1 text-xs text-slate-500">{passedTopics} topik latihan sudah lulus</p>
        </div>
        <div className="rounded-2xl border border-sky-100 bg-white p-5 ">
          <p className="text-sm text-slate-500">Materi Selesai</p>
          <p className="mt-2 text-3xl font-bold text-blue-700">{materiDone}</p>
          <p className="mt-1 text-xs text-slate-500">dari {available.length} topik tersedia</p>
        </div>
        <div className="rounded-2xl border border-sky-100 bg-white p-5 ">
          <p className="text-sm text-slate-500">Investigasi Selesai</p>
          <p className="mt-2 text-3xl font-bold text-blue-700">{investigasiDone}</p>
          <p className="mt-1 text-xs text-slate-500">kasus yang sudah diselidiki</p>
        </div>
        <div className="rounded-2xl border border-sky-100 bg-white p-5 ">
          <p className="text-sm text-slate-500">Rata-rata Nilai Latihan</p>
          <p className="mt-2 text-3xl font-bold text-blue-700">
            {averageScore === null ? '–' : `${averageScore}%`}
          </p>
          <p className="mt-1 text-xs text-slate-500">{attemptsAll.length} percobaan latihan</p>
        </div>
      </div>

      <section className="mt-4 flex flex-col gap-3 rounded-2xl border border-sky-100 bg-white p-5  sm:flex-row sm:items-center">
        <div className="sm:w-48">
          <p className="font-bold text-slate-800">Lencana</p>
          <p className="text-xs text-slate-500">{badgeCount}/3 diperoleh</p>
        </div>
        <div className="flex flex-wrap gap-3">
          {badges.map((b) => (
            <span
              key={b.name}
              className={`rounded-full px-4 py-2 text-sm font-semibold ${
                b.got ? 'bg-amber-50 text-amber-700' : 'bg-slate-100 text-slate-500'
              }`}
            >
              {b.name} · {b.got ? 'Diperoleh' : 'Belum diperoleh'}
            </span>
          ))}
        </div>
      </section>

      {resumeTopic && (
        <section className="mt-6 rounded-2xl border border-sky-100 bg-white p-6 ">
          <h2 className="text-lg font-bold text-slate-800">Lanjutkan Belajar</h2>
          <p className="mt-1 text-sm text-slate-500">
            {last && lastTopic ? 'Terakhir kamu membuka topik ini.' : 'Mulai dari topik yang sudah tersedia.'}
          </p>
          <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-center">
            <div className="min-w-0 flex-1">
              <h3 className="font-bold text-slate-800">{resumeTopic.title}</h3>
              <div className="mt-2 flex flex-wrap gap-2 text-xs font-semibold">
                <span
                  className="rounded-full px-3 py-1"
                  style={{
                    backgroundColor: `${getPillar(resumeTopic.pillar).color}1f`,
                    color: getPillar(resumeTopic.pillar).color,
                  }}
                >
                  {getPillar(resumeTopic.pillar).name}
                </span>
                {last?.slug === resumeTopic.slug && ACTIVITY_NAME[last.act] && (
                  <span className="rounded-full bg-slate-100 px-3 py-1 text-slate-500">
                    {ACTIVITY_NAME[last.act]}
                  </span>
                )}
              </div>
              <p className="mt-2 text-xs text-slate-500">
                {resumeStatus.finished} dari {resumeStatus.required} aktivitas selesai
              </p>
              <div className="mt-1 h-2 overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full bg-blue-600"
                  style={{
                    width: `${resumeStatus.required ? (resumeStatus.finished / resumeStatus.required) * 100 : 0}%`,
                  }}
                />
              </div>
            </div>
            <Link
              to={resumeTo}
              className="rounded-xl bg-blue-600 px-5 py-3 text-center text-sm font-semibold !text-white hover:bg-blue-700"
            >
              {resumeStatus.state === 'done' ? 'Tinjau' : resumeStatus.state === 'prog' ? 'Lanjutkan' : 'Mulai'} →
            </Link>
          </div>
        </section>
      )}

      <section className="mt-6 rounded-2xl border border-sky-100 bg-white p-6 ">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-800">Progres Belajar</h2>
          <span className="font-bold text-blue-700">{overall.pct}%</span>
        </div>
        <p className="mt-1 text-sm text-slate-500">
          Kamu sudah menyelesaikan {overall.done} dari {overall.total} topik tersedia.
        </p>
        <div className="mt-4 h-3 overflow-hidden rounded-full bg-slate-100">
          <div
            className="h-full rounded-full bg-blue-600 transition-all"
            style={{ width: `${overall.pct}%` }}
          />
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {PILLARS.map((pillar, i) => (
            <Link
              key={pillar.id}
              to={`/modul?pilar=${pillar.id}`}
              className="rounded-xl border border-slate-100 p-4 transition hover:border-sky-200"
            >
              <div className="flex items-center justify-between text-sm">
                <span className="font-semibold text-slate-700">{pillar.name}</span>
                <span className="font-bold" style={{ color: pillar.color }}>
                  {byPillar[i].pct}%
                </span>
              </div>
              <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full"
                  style={{ width: `${byPillar[i].pct}%`, backgroundColor: pillar.color }}
                />
              </div>
              <p className="mt-2 text-xs text-slate-500">
                {byPillar[i].done} dari {byPillar[i].total} topik tersedia selesai
              </p>
            </Link>
          ))}
        </div>
      </section>

      <section className="mt-6 rounded-2xl border border-sky-100 bg-white p-6 ">
        <h2 className="text-lg font-bold text-slate-800">Status per Topik</h2>
        <p className="mt-1 text-sm text-slate-500">
          Daftar ini menampilkan topik yang tersedia. Progres keseluruhan dihitung dari topik yang sudah tersedia.
        </p>

        <div className="mt-4 divide-y divide-slate-100">
          {rows.map(({ topic, record, status }) => {
            const pillar = getPillar(topic.pillar);
            return (
              <div
                key={topic.slug}
                className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0">
                  <p className="text-xs font-bold uppercase tracking-wide" style={{ color: pillar.color }}>
                    {pillar.name}
                  </p>
                  <Link
                    to={`/modul/${topic.slug}`}
                    className="font-bold text-slate-800 transition hover:text-blue-700"
                  >
                    {topic.title}
                  </Link>
                  <p className="mt-1 text-xs text-slate-500">
                    {topic.has.materi && `Materi ${status.done.materi ? '✓' : '–'}`}
                    {topic.has.investigasi &&
                      ` · Investigasi ${status.done.investigasi ? `✓ ${record.c?.score ?? 0}/100` : '–'}`}
                    {topic.has.kuis &&
                      ` · Latihan ${status.best !== null ? `terbaik ${status.best}% (${record.a.length}x)` : '–'}`}
                  </p>
                </div>
                <span
                  className={`w-fit shrink-0 rounded-full px-3 py-1 text-xs font-bold ${STATE_STYLE[status.state]}`}
                >
                  {STATE_LABEL[status.state]}
                </span>
              </div>
            );
          })}
          {rows.length === 0 && (
            <p className="py-6 text-sm text-slate-500">Belum ada topik yang tersedia.</p>
          )}
        </div>
      </section>

      <AssessmentPanel records={records}/>
      <section className="mt-6 rounded-2xl border border-sky-100 bg-white p-6 ">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="text-lg font-bold text-slate-800">Riwayat & Umpan Balik</h2>
          <div className="flex flex-wrap gap-2">
            {[
              { id: 'semua', label: 'Semua' },
              { id: 'materi', label: 'Materi' },
              { id: 'kuis', label: 'Latihan' },
              { id: 'investigasi', label: 'Investigasi' },
            ].map((f) => (
              <button
                key={f.id}
                type="button"
                aria-pressed={filter === f.id}
                onClick={() => { setFilter(f.id); setShowAll(false); }}
                className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                  filter === f.id
                    ? 'bg-blue-600 text-white'
                    : 'border border-sky-100 bg-white text-slate-600 hover:bg-sky-50'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        {visibleHistory.length === 0 ? (
          <div className="mt-5 rounded-xl bg-sky-50 px-5 py-8 text-center">
            <p className="font-semibold text-slate-700">Belum ada riwayat</p>
            <p className="mt-1 text-sm text-slate-500">
              Materi yang selesai, hasil latihan, dan investigasi akan tampil di sini.
            </p>
            <Link
              to="/modul"
              className="mt-4 inline-block rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold !text-white hover:bg-blue-700"
            >
              Mulai Belajar
            </Link>
          </div>
        ) : (
          <div className="mt-5 space-y-4">
            {visibleHistory.map((item) => (
              <Link
                key={item.key}
                to={item.to}
                className="block rounded-xl border border-slate-100 p-4 transition hover:border-sky-200"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <h3 className="font-bold text-slate-800">{item.topic.title}</h3>
                    <p className="mt-1 text-sm text-slate-500">{item.label}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-blue-700">
                      {item.pct === null ? 'Selesai' : item.kind === 'investigasi' ? `${item.pct}/100` : `${item.pct}%`}
                    </p>
                    {item.passed !== null && (
                      <p
                        className={`text-xs font-semibold ${
                          item.passed ? 'text-emerald-600' : 'text-amber-600'
                        }`}
                      >
                        {item.passed ? 'Lulus' : 'Belum lulus'}
                      </p>
                    )}
                  </div>
                </div>
                {item.at > 0 && <p className="mt-2 text-xs text-slate-500">{formatDate(item.at)}</p>}
                {item.kind === 'kuis' && <p className="mt-3 rounded-lg bg-sky-50 p-3 text-sm text-slate-600">{feedbackFor(item.pct)}</p>}
              </Link>
            ))}
          </div>
        )}
      </section>

      {filteredHistory.length > 5 && <div className="mt-3 text-center"><button type="button" className="lt-progress-more" onClick={() => setShowAll(v => !v)}>{showAll ? 'Tampilkan lebih sedikit' : 'Lihat semua riwayat'}</button></div>}
      <div className="mt-8 flex justify-end">
        <button
          type="button"
          onClick={handleReset}
          disabled={resetting}
          className="rounded-xl border border-red-200 px-4 py-2 text-xs font-semibold text-red-500 transition hover:bg-red-50"
        >
          Hapus progres pada akun ini
        </button>
      </div>
      {resetError && <p role="alert" className="mt-3 text-sm text-red-700">{resetError}</p>}
      </div>
    </LearnShell>
  );
}