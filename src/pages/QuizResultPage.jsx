import { Link, useParams } from 'react-router-dom';
import { getAttempt } from '../utils/progressStore';
import { getQuiz } from '../data/quizData';
import { PASS_SCORE } from '../utils/rules';

const isRight = (q, i) => (Array.isArray(q.ans) ? q.ans.includes(i) : q.ans === i);
const isPicked = (a, i) => (Array.isArray(a) ? a.includes(i) : a === i);

export default function QuizResultPage({ topic }) {
  const { attemptId } = useParams();
  const attempt = getAttempt(topic.slug, attemptId);
  const questions = getQuiz(topic.slug).filter((q) => q.type !== 'refl');

  if (!attempt) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f5f9ff] p-5">
        <div className="max-w-md rounded-2xl border border-sky-100 bg-white p-8 text-center shadow-sm">
          <h1 className="text-xl font-bold text-slate-800">Hasil tidak ditemukan</h1>
          <p className="mt-2 text-sm text-slate-500">
            Percobaan ini tidak ada atau sudah dihapus.
          </p>
          <Link
            to={`/modul/${topic.slug}`}
            className="mt-5 inline-block rounded-xl bg-sky-600 px-5 py-3 text-sm font-semibold !text-white hover:bg-sky-700"
          >
            Kembali ke topik
          </Link>
        </div>
      </div>
    );
  }

  const { score, answers } = attempt;

  return (
    <div className="min-h-screen bg-[#f5f9ff] px-4 py-8 sm:px-8">
      <div className="mx-auto max-w-4xl">
        <Link
          to={`/modul/${topic.slug}`}
          className="text-sm font-semibold text-sky-600 hover:text-sky-800"
        >
          Kembali ke topik
        </Link>

        <div className="mt-6 rounded-2xl border border-sky-100 bg-white p-6 text-center shadow-sm">
          <p className="text-sm font-semibold text-sky-600">
            Hasil percobaan ke-{attempt.n} · {topic.title}
          </p>
          <p className="mt-2 text-5xl font-bold text-sky-700">{score.pct}%</p>
          <p className="mt-2 text-sm text-slate-500">
            {score.earned} dari {score.total} poin · {score.correct} benar, {score.wrong} salah
          </p>
          <p
            className={`mt-3 text-sm font-bold ${
              score.passed ? 'text-green-700' : 'text-amber-700'
            }`}
          >
            {score.passed
              ? 'Lulus'
              : `Belum lulus. Batas lulus ${PASS_SCORE}%.`}
          </p>
          {score.weak.length > 0 && (
            <p className="mt-3 text-sm text-slate-600">
              Konsep yang perlu diulang: {score.weak.join(', ')}
            </p>
          )}
        </div>

        <div className="mt-6 space-y-5">
          {questions.map((q, index) => {
            const a = answers[q.id];
            return (
              <div
                key={q.id}
                className="rounded-2xl border border-sky-100 bg-white p-5 shadow-sm sm:p-6"
              >
                <p className="text-xs font-bold uppercase tracking-wide text-sky-600">
                  Pertanyaan {index + 1} dari {questions.length}
                </p>
                <h2 className="mt-2 font-bold text-slate-800">{q.question}</h2>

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
                        {right && (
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
            to={`/modul/${topic.slug}`}
            className="rounded-xl bg-sky-600 px-6 py-4 text-center font-semibold !text-white hover:bg-sky-700"
          >
            Kembali ke topik
          </Link>
        </div>
      </div>
    </div>
  );
}