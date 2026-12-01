import '../styles/quiz.css';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import LearnShell from '../components/LearnShell';
import { fetchQuiz } from '../lib/content';
import { useContentQuery } from '../lib/useContentQuery';
import { getPillar } from '../data/topics';
import { getRecord, submitQuiz, saveQuizDraft } from '../utils/progressStore';


const isRefl = (q) => q.type === 'refl';
const isMulti = (q) => q.type === 'multi';

export default function QuizPage({ topic }) {
  return <QuizLoader key={topic.id} topic={topic} />;
}
function QuizLoader({topic}) {
  const fetcher=useCallback(()=>fetchQuiz(topic.id),[topic.id]);
  const {data,loading,error,reload}=useContentQuery(fetcher);
  if(loading || error || !data?.questions?.length) return <LearnShell active="topik" title="Latihan Soal"><p>{loading?'Memuat soal...':error || 'Soal belum tersedia'}</p>{error && <button onClick={reload}>Coba lagi</button>}<Link to={`/modul/${topic.slug}`}>Kembali ke topik</Link></LearnShell>;
  return <QuizSession key={data.id} topic={topic} quiz={data}/>;
}

function QuizSession({ topic, quiz }) {
  const navigate = useNavigate();
  const pillar = getPillar(topic.pillar);
  const questions = quiz.questions;
  const [draft] = useState(()=>{const d=getRecord(topic.slug).quizDraft;return d?.quizId===quiz.id && d.version===quiz.version?d:{};});
  const lock=useRef(false);

  const [current, setCurrent] = useState(() => Math.min(Math.max(0, Math.trunc(Number(draft.current) || 0)), Math.max(0, questions.length - 1)));
  const [answers, setAnswers] = useState(() => draft.answers || {});
  const [confirming, setConfirming] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const [previousBest] = useState(() => {
    const attempts = getRecord(topic.slug).a || [];
    return attempts.length ? Math.max(...attempts.map((a) => a.score.pct)) : null;
  });

  const [draftError,setDraftError]=useState('');
  useEffect(()=>{
    if(sending || lock.current)return;
    let active=true;
    const timer=setTimeout(()=>saveQuizDraft(topic.slug,{quizId:quiz.id,version:quiz.version,current,answers}).then(()=>{if(active)setDraftError('');}).catch(()=>{if(active)setDraftError('Draft gagal disimpan. Ubah jawaban atau coba lagi.');}),350);
    return ()=>{active=false;clearTimeout(timer);};
  },[topic.slug,quiz.id,quiz.version,current,answers,sending]);

  if (questions.length === 0) {
    return (
      <LearnShell active="topik" title="Latihan Soal">
        <div className="mx-auto max-w-md rounded-xl border border-sky-100 bg-white p-8 text-center ">
          <h2 className="text-xl font-bold text-slate-800">Soal belum tersedia</h2>
          <p className="mt-2 text-sm text-slate-500">
            Latihan soal untuk topik {topic.title} masih disiapkan.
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

  const q = questions[current];
  const value = answers[q.id];
  const isLast = current === questions.length - 1;
  const graded = questions.filter((x) => !isRefl(x));
  const totalPoints = graded.reduce((n, x) => n + x.pts, 0);

  const isAnswered = (x) => {
    const a = answers[x.id];
    if (isRefl(x)) return typeof a === 'string' && a.trim().length >= quiz.reflection_min_length;
    const valid = (i) => Number.isInteger(i) && i >= 0 && i < x.options.length;
    return isMulti(x) ? Array.isArray(a) && a.length > 0 && a.every(valid) : valid(a);
  };
  const answeredCount = questions.filter(isAnswered).length;
  const unanswered = graded.filter((x) => !isAnswered(x));

  const pick = (i) => {
    if (isMulti(q)) {
      const now = Array.isArray(value) ? value : [];
      setAnswers({
        ...answers,
        [q.id]: now.includes(i) ? now.filter((x) => x !== i) : [...now, i],
      });
    } else {
      setAnswers({ ...answers, [q.id]: i });
    }
  };

  const jump = (i) => {
    setConfirming(false);
    setCurrent(i);
  };

  // await dipakai supaya nanti tetap jalan saat submitQuiz berpindah ke Supabase (async).
  const send = async () => {
    if (lock.current || questions.some(x=>!isAnswered(x))) return;
    lock.current=true;
    setSending(true);
    const reflectionQ = questions.find(isRefl);
    const rawReflection = reflectionQ ? answers[reflectionQ.id] : '';
    const reflection = typeof rawReflection === 'string' ? rawReflection.trim() : '';
    setError('');
    try {
      const attempt = await submitQuiz(topic.slug, quiz.id, Object.fromEntries(graded.map(x=>[x.id,answers[x.id]])), reflection, questions);
      navigate(`/modul/${topic.slug}/hasil/${attempt.id}`);
    } catch {
      setError('Jawaban belum berhasil disimpan. Silakan coba lagi.');
      lock.current=false;
      setSending(false);
    }
  };

  return (
    <LearnShell active="topik" title="Latihan Soal">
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
        <span className="font-semibold text-slate-700">Latihan soal</span>
      </nav>

      <div className="lt-quiz mx-auto max-w-3xl">
        <div className="rounded-xl border border-blue-100 bg-blue-50 p-5 sm:p-6">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-600">Latihan Soal</span>
          <h2 className="mt-2 text-2xl font-bold text-slate-800 sm:text-2xl">Uji Pemahamanmu</h2>
          <div className="mt-4 flex flex-wrap gap-x-5 gap-y-1 text-sm text-slate-600">
            <span>{questions.length} Soal</span>
            <span>{totalPoints} Poin Maksimal</span>
            <span>Batas lulus {quiz.passing_score}%</span>
            {previousBest !== null && <span>Nilai tertinggimu {previousBest}%</span>}
          </div>
        </div>

        <p className="mt-5 text-sm text-slate-600">{answeredCount} dari {questions.length} soal dijawab</p>
        <div
          className="mt-2 h-2 overflow-hidden rounded-full bg-slate-100"
          aria-hidden="true"
        >
          <div
            className="h-full rounded-full bg-sky-500 transition-all duration-300"
            style={{ width: `${(answeredCount / questions.length) * 100}%` }}
          />
        </div>

        <div className="mt-4 flex flex-wrap gap-2" aria-label="Navigasi soal">
          {questions.map((x, j) => (
            <button
              key={x.id}
              type="button"
              disabled={sending}
              onClick={() => jump(j)}
              aria-label={`Soal ${j + 1}${isAnswered(x) ? ', sudah dijawab' : ''}`}
              aria-current={j === current ? 'true' : undefined}
              className={`h-10 w-10 rounded-xl text-sm font-bold transition ${
                j === current
                  ? 'bg-blue-600 text-white'
                  : isAnswered(x)
                    ? 'bg-sky-100 text-sky-700'
                    : 'border border-slate-200 bg-white text-slate-500 hover:border-sky-300'
              }`}
            >
              {j + 1}
            </button>
          ))}
        </div>

        <section className="mt-5 rounded-xl border border-sky-100 bg-white p-6 ">
          <p className="text-xs text-slate-400">
            <b className="text-slate-600">
              Soal {current + 1} dari {questions.length}
            </b>
            {' · '}
            {isRefl(q) ? 'Refleksi (tidak dinilai)' : `${q.diff} · ${q.pts} poin`}
            {isMulti(q) && ' · Pilih semua yang tepat'}
          </p>
          <h3 className="mt-2 text-lg font-bold leading-snug text-slate-800">{q.question}</h3>

          {isRefl(q) ? (
            <>
              <label htmlFor="jawaban-refleksi" className="sr-only">
                Jawaban refleksi
              </label>
              <textarea
                id="jawaban-refleksi"
                rows={4}
                disabled={sending}
                value={value || ''}
                onChange={(e) => setAnswers({ ...answers, [q.id]: e.target.value })}
                placeholder="Tulis jawabanmu"
                className="mt-4 w-full rounded-xl border border-slate-200 p-3 text-sm text-slate-700 outline-none transition focus:border-sky-400 focus:ring-2 focus:ring-sky-100"
              />
            </>
          ) : (
            <div
              className="mt-4 space-y-3"
              role={isMulti(q) ? 'group' : 'radiogroup'}
              aria-label="Pilihan jawaban"
            >
              {q.options.map((option, i) => {
                const on = Array.isArray(value) ? value.includes(i) : value === i;
                return (
                  <button
                    key={option}
                    type="button"
                    role={isMulti(q) ? 'checkbox' : 'radio'}
                    aria-checked={on}
                    disabled={sending}
                    onClick={() => pick(i)}
                    className={`flex w-full items-center gap-3 rounded-xl border p-3.5 text-left text-sm transition ${
                      on ? 'border-sky-500 bg-sky-50' : 'border-slate-200 hover:border-sky-300'
                    }`}
                  >
                    <span
                      className={`flex h-7 w-7 shrink-0 items-center justify-center text-xs font-bold ${
                        isMulti(q) ? 'rounded-md' : 'rounded-full'
                      } ${on ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-600'}`}
                    >
                      {String.fromCharCode(65 + i)}
                    </span>
                    <span className="flex-1 text-slate-700">{option}</span>
                  </button>
                );
              })}
            </div>
          )}
        </section>

        {draftError && <p role="alert" className="mt-4 text-sm text-red-700">{draftError}</p>}
        {error && <p role="alert" className="mt-4 text-sm text-red-700">{error}</p>}
        {confirming && (
          <div
            className="mt-5 rounded-xl border border-amber-200 bg-amber-50 p-5"
            role="region"
            aria-label="Konfirmasi"
          >
            <p className="font-bold text-slate-800">Kirim jawaban sekarang?</p>
            <p className="mt-1 text-sm leading-relaxed text-slate-600">
              {unanswered.length > 0
                ? `Masih ada ${unanswered.length} soal belum dijawab (nomor ${unanswered
                    .map((x) => questions.indexOf(x) + 1)
                    .join(', ')}). Lengkapi sebelum mengirim.`
                : 'Semua soal yang dinilai sudah dijawab.'}{' '}
              {questions.some(x=>isRefl(x) && !isAnswered(x)) && ` Refleksi minimal ${quiz.reflection_min_length} karakter. `} Setelah dikirim, jawaban tidak bisa diubah, tetapi kamu bisa mencoba lagi.
            </p>
            <div className="mt-4 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={send}
                disabled={sending || questions.some(x=>!isAnswered(x))}
                className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
              >
                {sending ? 'Menyimpan...' : 'Ya, kirim'}
              </button>
              <button
                type="button"
                disabled={sending}
                onClick={() => setConfirming(false)}
                className="rounded-xl border border-sky-200 bg-white px-5 py-2.5 text-sm font-semibold text-sky-700 hover:bg-sky-50"
              >
                Kembali periksa
              </button>
            </div>
          </div>
        )}

        <div className="mt-5 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => jump(current - 1)}
            disabled={sending || current === 0}
            className="rounded-xl border border-sky-200 bg-white px-5 py-3 text-sm font-semibold text-sky-700 hover:bg-sky-50 disabled:cursor-not-allowed disabled:opacity-40"
          >
            ← Sebelumnya
          </button>
          {isLast ? (
            <button
              type="button"
              disabled={sending}
              onClick={() => setConfirming(true)}
              className="rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700"
            >
              Kirim jawaban
            </button>
          ) : (
            <button
              type="button"
              disabled={sending}
              onClick={() => jump(current + 1)}
              className="rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700"
            >
              Berikutnya →
            </button>
          )}
        </div>
      </div>
    </LearnShell>
  );
}