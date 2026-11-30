import '../styles/quiz.css';
import { Link, useParams } from 'react-router-dom';
import LearnShell from '../components/LearnShell';
import { getQuiz } from '../data/quizData';
import { getPillar } from '../data/topics';
import { getRecord } from '../utils/progressStore';
import { PASS_SCORE } from '../utils/rules';

const isRight = (q, i) => (Array.isArray(q.ans) ? q.ans.includes(i) : q.ans === i);
const isPicked = (a, i) => (Array.isArray(a) ? a.includes(i) : a === i);

export default function QuizResultPage({ topic }) {
  const { attemptId } = useParams();
  const record = getRecord(topic.slug);
  const attempt = record.a.find((x) => String(x.id) === String(attemptId)) || null;
  const questions = getQuiz(topic.slug);
  
  const pillar = getPillar(topic.pillar);

  if (!attempt) {
    return (
      <LearnShell active="topik" title="Hasil & Pembahasan">
        <div className="mx-auto max-w-md rounded-xl border border-sky-100 bg-white p-8 text-center ">
          <h2 className="text-xl font-bold text-slate-800">Hasil tidak ditemukan</h2>
          <p className="mt-2 text-sm text-slate-500">
            Percobaan ini tidak ada atau sudah dihapus.
          </p>
          <Link
            to={`/modul/${topic.slug}`}
            className="mt-5 inline-block rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold !text-white hover:bg-blue-700"
          >
            Kembali ke topik
          </Link>
        </div>
      </LearnShell>
    );
  }

  const { score, answers } = attempt;
  const gradedTotal = score.correct + score.wrong;
  const okById = Object.fromEntries(score.items.map((item) => [item.id, item.ok]));
  const bestScore = Math.max(...record.a.map((x) => x.score.pct));
  const previousAttempt = record.a.find((x) => x.n === attempt.n - 1);
  const diff = previousAttempt ? Math.round((score.pct - previousAttempt.score.pct) * 10) / 10 : null;

  return (
    <LearnShell active="topik" title="Hasil & Pembahasan">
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
        <span className="font-semibold text-slate-700">Hasil percobaan {attempt.n}</span>
      </nav>

      <div className="lt-quiz mx-auto max-w-4xl">
        <div className="rounded-xl border border-sky-100 bg-white p-6 text-center ">
          <p className="text-sm font-semibold text-sky-600">
            Hasil percobaan ke-{attempt.n} · {topic.title}
          </p>
          <p className="mt-2 text-5xl font-bold text-sky-700">{score.pct}%</p>
          <p className="mt-2 text-sm text-slate-500">
            {score.earned} dari {score.total} poin · {score.correct} benar, {score.wrong} salah (dari {gradedTotal} soal dinilai)
          </p>
          <p
            className={`mt-3 inline-block rounded-full px-4 py-1.5 text-sm font-bold ${
              score.passed ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'
            }`}
          >
            {score.passed ? 'Lulus' : `Belum lulus · batas lulus ${PASS_SCORE}%`}
          </p>

          <div className="mt-4 flex flex-wrap justify-center gap-x-6 gap-y-1 text-xs text-slate-400">
            <span>Nilai tertinggi: {bestScore}%</span>
            {diff !== null && (
              <span>
                Perubahan dari percobaan sebelumnya: {diff > 0 ? '+' : ''}
                {diff} poin persentase
              </span>
            )}
          </div>

          {score.weak.length > 0 ? (
            <div className="mx-auto mt-5 max-w-xl rounded-xl bg-amber-50 p-4 text-left">
              <p className="text-sm font-bold text-amber-800">Konsep yang perlu diulang</p>
              <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-amber-900">
                {score.weak.map((concept) => (
                  <li key={concept}>{concept}</li>
                ))}
              </ul>
              {topic.has.materi && (
                <Link
                  to={`/modul/${topic.slug}/materi/1`}
                  className="mt-3 inline-block text-sm font-bold text-amber-800 underline"
                >
                  Buka kembali materi →
                </Link>
              )}
            </div>
          ) : (
            <p className="mt-5 text-sm font-semibold text-emerald-700">
              Semua jawabanmu benar. Kerja bagus!
            </p>
          )}
        </div>

        <h2 className="mb-4 mt-8 text-lg font-bold text-slate-800">Tinjauan Soal</h2>

        <div className="space-y-5">
          {questions.map((q, index) => {
            const a = answers[q.id];

            if (q.type === 'refl') {
              return (
                <div
                  key={q.id}
                  className="rounded-xl border border-sky-100 bg-white p-5  sm:p-6"
                >
                  <p className="text-xs font-bold uppercase tracking-wide text-sky-600">
                    Soal {index + 1} · Refleksi (tidak dinilai)
                  </p>
                  <h3 className="mt-2 font-bold text-slate-800">{q.question}</h3>
                  <p className="mt-3 rounded-xl bg-slate-50 p-4 text-sm text-slate-600">
                    <b>Jawabanmu:</b> {attempt.reflection || a || '(kosong)'}
                  </p>
                </div>
              );
            }

            const correct = okById[q.id];
            const wrongPicked = (Array.isArray(a) ? a : a !== undefined ? [a] : []).filter(
              (i) => !isRight(q, i)
            );
            return (
              <div
                key={q.id}
                className="rounded-xl border border-sky-100 bg-white p-5  sm:p-6"
              >
                <div className="flex items-start justify-between gap-3">
                  <p className="text-xs font-bold uppercase tracking-wide text-sky-600">
                    Soal {index + 1} · {q.diff} · {q.concept}
                    {q.type === 'multi' && ' · Pilih semua yang tepat'}
                  </p>
                  <span
                    className={`shrink-0 rounded-full px-3 py-1 text-xs font-bold ${
                      correct ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-600'
                    }`}
                  >
                    {correct ? `Benar · +${q.pts}` : 'Salah'}
                  </span>
                </div>
                <h3 className="mt-2 font-bold text-slate-800">{q.question}</h3>
                {(a === undefined || (Array.isArray(a) && !a.length)) && (
                  <p className="mt-2 text-xs font-semibold text-red-500">(tidak dijawab)</p>
                )}

                <div className="mt-4 space-y-3">
                  {q.options.map((option, i) => {
                    const right = isRight(q, i);
                    const picked = isPicked(a, i);
                    let style = 'border-slate-200';
                    if (right) style = 'border-green-400 bg-green-50';
                    else if (picked) style = 'border-red-300 bg-red-50';
                    return (
                      <div
                        key={i}
                        className={`flex items-center gap-3 rounded-xl border p-3 text-sm ${style}`}
                      >
                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-slate-100 text-xs font-bold text-slate-600">
                          {String.fromCharCode(65 + i)}
                        </span>
                        <span className="flex-1 text-slate-700">{option}</span>
                        {right && picked && (
                          <span className="text-xs font-bold text-green-700">Pilihan benar</span>
                        )}
                        {right && !picked && (
                          <span className="text-xs font-bold text-green-700">Jawaban benar</span>
                        )}
                        {picked && !right && (
                          <span className="text-xs font-bold text-red-600">Jawabanmu</span>
                        )}
                      </div>
                    );
                  })}
                </div>

                <div className="mt-4 rounded-xl bg-sky-50 p-4">
                  <p className="text-sm font-bold text-sky-800">Pembahasan</p>
                  <p className="mt-1 text-sm text-slate-600">{q.explanation}</p>
                  {wrongPicked.map((i) =>
                    q.why?.[i] ? (
                      <p key={i} className="mt-2 text-sm text-slate-600">
                        <b>Mengapa “{q.options[i]}” kurang tepat:</b> {q.why[i]}
                      </p>
                    ) : null
                  )}
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <Link
            to={`/modul/${topic.slug}/kuis`}
            className="rounded-xl border border-sky-200 bg-white px-6 py-4 text-center font-semibold text-sky-700 hover:bg-sky-50"
          >
            Coba lagi
          </Link>
          <Link
            to="/progress"
            className="rounded-xl border border-sky-200 bg-white px-6 py-4 text-center font-semibold text-sky-700 hover:bg-sky-50"
          >
            Lihat progres
          </Link>
          <Link
            to={`/modul/${topic.slug}`}
            className="rounded-xl bg-blue-600 px-6 py-4 text-center font-semibold !text-white hover:bg-blue-700"
          >
            Kembali ke topik
          </Link>
        </div>
      </div>
    </LearnShell>
  );
}