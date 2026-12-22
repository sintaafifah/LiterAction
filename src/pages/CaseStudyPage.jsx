import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import LearnShell from '../components/LearnShell';
import { useContent } from '../context/ContentContext';
import { fetchCase } from '../lib/content';
import { useContentQuery } from '../lib/useContentQuery';
import { completeCase, getRecord, saveCaseDraft, fetchCaseReport } from '../utils/progressStore';

import '../styles/investigation.css';


// Tahap: kronologi, bukti, analisis, keputusan, laporan.


function EvidenceText({ evidence }) {
  return<div className="lt-evidence-text">
<p className="lt-evidence-meta">Sumber: {evidence.from}{evidence.time ? ` · Pukul ${evidence.time}` : ''}</p>
<ul>{evidence.lines.map((line, i) =><li key={i}>{line}</li>)}</ul>
</div>;
}

function scoreLabel(score) {
  if (score === 5) return 'Sangat Baik!';
  if (score >= 4) return 'Baik';
  if (score >= 3) return 'Cukup';
  return 'Perlu belajar lagi';
}

export default function CaseStudyPage({ topic }) {
  return<CaseLoader key={topic.id} topic={topic} />;
}
function CaseLoader({topic}) {
  const fetcher=useCallback(()=>fetchCase(topic.id),[topic.id]);
  const {data,loading,error,reload}=useContentQuery(fetcher);
  if(loading || error || !data) return<LearnShell active="topik" title="Investigasi Kasus"><p>{loading?'Memuat kasus...':error || 'Kasus belum tersedia'}</p>{error &&<button onClick={reload}>Coba lagi</button>}<Link to={`/modul/${topic.slug}`}>Kembali ke topik</Link></LearnShell>;
  return<CaseStudyContent key={data.id} topic={topic} data={data}/>;
}

function CaseStudyContent({ topic,data }) {
  const {getPillar}=useContent();
  const pillar = getPillar(topic.pillar);
  const [busy,setBusy]=useState(false);
  const lock=useRef(false);
  const [report,setReport]=useState(null);
  const [reportRetry,setReportRetry]=useState(0);

  const [storageError, setStorageError] = useState('');
  const [previous, setPrevious] = useState(() =>getRecord(topic.slug).c || null);
  const [draft] = useState(() =>getRecord(topic.slug).caseDraft?.revision === 5 && getRecord(topic.slug).caseDraft?.caseId === data.id && getRecord(topic.slug).caseDraft?.version === data.version ? getRecord(topic.slug).caseDraft : {});
  const [seen, setSeen] = useState(() =>Array.isArray(draft.seen) ? draft.seen.filter(i =>Number.isInteger(i) && i >= 0 && i< (data?.ev.length || 0)) : []);
  const [answers, setAnswers] = useState(() =>(data?.q || []).map((q, i) =>Number.isInteger(draft.answers?.[i]) && draft.answers[i] >= 0 && draft.answers[i]< q.o.length ? draft.answers[i] : null));
  const [reflection, setReflection] = useState(() =>draft.reflection || '');
  const [stage, setStage] = useState(() =>{
    const allEvidence = data?.ev.every((_, i) =>seen.includes(i));
    if (previous?.done && draft.stage == null) return 4;
    if (draft.stage >= 3 && allEvidence && answers.slice(0, data.analysisCount).every(Number.isInteger)) return 3;
    if (draft.stage >= 2 && allEvidence) return 2;
    return draft.stage >= 1 ? 1 : 0;
  });
  useEffect(() =>{
    if(stage===4 || lock.current) return;
    const timer=setTimeout(()=>{saveCaseDraft(topic.slug,{revision:5,caseId:data.id,version:data.version,stage,seen,answers,reflection}).catch(()=>setStorageError('Draft gagal disimpan. Coba ubah jawaban atau lanjutkan kembali.'));},350);
    return ()=>clearTimeout(timer);
  },[topic.slug,data,stage,seen,answers,reflection]);
  useEffect(()=>{
    if(stage!==4 || !previous?.id)return;
    let active=true;
    fetchCaseReport(previous.id).then(r=>{if(active)setReport(r);}).catch(()=>{if(active)setStorageError('Laporan gagal dimuat. Silakan coba lagi.');});
    return ()=>{active=false;};
  },[stage,previous,reportRetry]);

  if (!data) {
    return (
<LearnShell active="topik" title="Investigasi Kasus">
<div className="mx-auto max-w-md rounded-xl border border-sky-100 bg-white p-8 text-center ">
<h2 className="text-xl font-bold text-slate-800">Kasus belum tersedia</h2>
<p className="mt-2 text-sm text-slate-500">
            Investigasi untuk topik {topic.title} masih disiapkan.
</p>
<Link
            to={`/modul/${topic.slug}`}
            className="mt-5 inline-block rounded-xl bg-[#2563eb] px-5 py-3 text-sm font-semibold !text-white hover:bg-[#1d4ed8]"
          >
            Kembali ke topik
</Link>
</div>
</LearnShell>
    );
  }

  const questions = data.q;
  const answered = answers.filter(Number.isInteger).length;
  const correct = previous?.correct ?? 0;
  const allSeen = data.ev.every((_, i) =>seen.includes(i));

  const move = (next) =>{
    setStage(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const toggleSeen = (i) =>
    setSeen((list) =>(list.includes(i) ? list.filter((x) =>x !== i) : [...list, i]));

  const choose = (qi, oi) =>
    setAnswers((list) =>{
      const copy = [...list];
      copy[qi] = oi;
      return copy;
    });

  const finishAnalysis = async () =>{
    if(lock.current || !allSeen || answered!==questions.length || reflection.trim().length<data.reflectionMin)return;
    lock.current=true;setBusy(true);setStorageError('');
    try {
      const saved=await completeCase(topic.slug,data.id,Object.fromEntries(questions.map((q,i)=>[q.key,answers[i]])),reflection.trim());
      setPrevious(saved);setReport(null);move(4);
    } catch {setStorageError('Hasil gagal disimpan. Silakan coba lagi.');}
    finally {lock.current=false;setBusy(false);}
  };

  const restart = () =>{
    setStorageError('');
    setSeen([]);
    setReflection('');
    setAnswers(questions.map(() =>null));
    move(0);
  };

  const progressPill = (
<div className="shrink-0 rounded-xl border border-sky-100 bg-white px-4 py-3 ">
<p className="text-xs font-semibold text-slate-500">
        {stage === 1 ? `${seen.length} dari ${data.ev.length} bukti` : `${answered} dari ${questions.length} soal`}
</p>
<div className="mt-2 h-1.5 w-36 overflow-hidden rounded-full bg-slate-100">
<div
          className="h-full rounded-full bg-sky-500 transition-all"
          style={{ width: `${stage === 1 ? (seen.length / data.ev.length) * 100 : (answered / questions.length) * 100}%` }}
        />
</div>
</div>
  );

  const header = (title, sub, step) =>(
<div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
<div>
        {step ? (
<p className="text-xs font-bold uppercase tracking-wide text-sky-600">{step}</p>
        ) : (
<span className="rounded-full bg-sky-50 px-3 py-1 text-xs font-semibold text-sky-700">
            Investigasi Kasus
</span>
        )}
<h2 className="mt-2 text-2xl font-bold text-slate-900">{title}</h2>
<p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-500">{sub}</p>
</div>
      {stage >0 && stage< 4 && progressPill}
</div>
  );

  const backButton = (
<button
      type="button"
      disabled={busy} onClick={() =>move(stage - 1)}
      className="rounded-xl border border-sky-200 bg-white px-5 py-3 text-sm font-semibold text-sky-700 hover:bg-sky-50"
    >Kembali
</button>
  );

  const primary =
    'rounded-xl bg-[#2563eb] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#1d4ed8] disabled:cursor-not-allowed disabled:opacity-40';

  return (
<LearnShell active="topik" title="Investigasi Kasus">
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
<span className="font-semibold text-slate-700">Investigasi Kasus</span>
</nav>

<div className="lt-case mx-auto max-w-4xl">
        {storageError &&<p role="alert" className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">{storageError}</p>}
<ol className="lt-case-steps" aria-label="Tahapan investigasi">
          {["Kronologi", "Pemeriksaan bukti", "Analisis", "Keputusan", "Laporan akhir"].map((label, i) =><li key={label} aria-current={stage === i ? "step" : undefined} className={stage === i ? "current" : stage >i ? "completed" : ""}>{i + 1}. {label}</li>)}
</ol>
        {stage === 0 && (
<>
            {header(`Investigasi #01: ${data.name}`, data.intro)}
            {previous?.done && (
<p className="-mt-3 mb-5 inline-block rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                Skor terakhirmu: {previous.score ?? 0}/100
</p>
            )}

<div className="flex items-center gap-5 rounded-xl border border-sky-100 bg-sky-50 p-5">
<img src="/images/step-investigasi.webp" alt="" className="hidden h-24 object-contain sm:block" />
<div className="rounded-xl rounded-bl-none bg-white p-4 ">
<p className="text-sm font-bold text-sky-800">{data.bubbleFrom}</p>
<p className="mt-1 text-sm leading-relaxed text-slate-600">{data.bubble}</p>
</div>
</div>

<section className="mt-6 rounded-xl border border-sky-100 bg-white p-6 ">
<h3 className="text-lg font-bold text-slate-800">Kronologi Kasus</h3>
<ol className="lt-story" aria-label="Urutan kejadian">
                {data.events.map(event =>(
<li className="lt-story-part" key={event.id}>
<span className="lt-story-time">{event.time}</span>
<h4>{event.title}</h4>
<p>{event.description}</p>
</li>
                ))}
</ol>
</section>

<div className="mt-6 flex justify-end">
<button type="button" onClick={() =>move(1)} className={primary}>
                Mulai Investigasi</button>
</div>
</>
        )}

        {stage === 1 && (
<>
            {header(
              'Pemeriksaan Bukti',
              'Periksa setiap bukti berikut dengan cermat. Tandai bukti yang sudah kamu baca, lalu gunakan informasinya untuk menjawab pertanyaan pada tahap analisis.',
              'Langkah 2 dari 5'
            )}

            {topic.slug === 'phishing' &&<aside className="lt-terms"><strong>Istilah dalam kasus</strong><p>PIN: angka rahasia akun. OTP: kode verifikasi sekali pakai. Domain: alamat utama situs. HTTPS: koneksi terenkripsi antara browser dan situs. Sesi: periode akses akun setelah masuk.</p></aside>}
<div className="grid gap-4">
              {data.ev.map((e, i) =>{
                const isSeen = seen.includes(i);
                return (
<article
                    key={e.k}
                    className={`flex flex-col rounded-xl border bg-white p-5  ${
                      isSeen ? 'border-emerald-300' : 'border-sky-100'
                    }`}
                  >
<header className="flex items-center gap-2">
                      
<b className="text-sm text-slate-800">{e.k}</b>
<span
                        className={`ml-auto rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                          isSeen ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'
                        }`}
                      >
                        {isSeen ? '✓ Diperiksa' : 'Belum diperiksa'}
</span>
</header>
<h3 className="mt-3 font-bold text-slate-800">{e.t}</h3>
<EvidenceText evidence={e} />
<button
                      type="button"
                      aria-pressed={isSeen}
                      onClick={() =>toggleSeen(i)}
                      className="mt-4 rounded-xl border border-sky-200 px-4 py-2.5 text-sm font-semibold text-sky-700 hover:bg-sky-50"
                    >
                      {isSeen ? 'Batal tandai' : 'Tandai sudah diperiksa'}
</button>
</article>
                );
              })}
</div>

<div className="mt-6 flex items-center justify-between gap-3">
              {backButton}
<button type="button" onClick={() =>move(2)} disabled={!allSeen} className={primary}>
                Lanjut ke Analisis</button>
</div>
            {!allSeen && (
<p className="mt-2 text-right text-xs text-slate-400">
                Tandai semua bukti untuk melanjutkan.
</p>
            )}
</>
        )}

        {(stage === 2 || stage === 3) && (
<>
            {header(
              stage === 2 ? 'Analisis Kasus' : 'Pengambilan Keputusan',
              stage === 2 ? "Baca bukti yang disertakan pada setiap soal, lalu pilih kesimpulan yang paling didukung informasi. Tidak perlu kembali ke tahap sebelumnya." : "Baca situasi dan bukti pada setiap soal. Pilih tindakan yang paling tepat, lalu tuliskan kesimpulanmu.",
              stage === 2 ? 'Langkah 3 dari 5' : 'Langkah 4 dari 5'
            )}

<div className="space-y-5">
              {questions.map((q, qi) =>(stage === 2 ? qi< data.analysisCount : qi >= data.analysisCount) && (
<fieldset key={q.q} className="rounded-xl border border-sky-100 bg-white p-5 ">
<legend className="sr-only">Pertanyaan {qi + 1}</legend>
<p className="flex gap-3 font-semibold text-slate-800">
<span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-sky-100 text-sm font-bold text-sky-700">
                      {qi + 1}
</span>
                    {q.q}
</p>
                  {q.evidence?.length >0 &&<div className="lt-question-evidence">
<h4>Baca bukti berikut sebelum menjawab</h4>
                    {q.evidence.map(index =><div className="lt-reference" key={index}>
<strong>{data.ev[index].k} — {data.ev[index].t}</strong>
<EvidenceText evidence={data.ev[index]} />
</div>)}
</div>}
<div className="mt-4 space-y-2" role="group" aria-label={`Pilihan jawaban ${qi + 1}`}>
                    {q.o.map((option, oi) =>{
                      const picked = answers[qi] === oi;
                      return (
<button
                          key={option}
                          type="button"
                          aria-pressed={picked}
                          disabled={busy} onClick={() =>choose(qi, oi)}
                          className={`flex w-full items-start gap-3 rounded-xl border p-3.5 text-left text-sm transition ${
                            picked
                              ? 'border-sky-400 bg-sky-50 text-sky-800'
                              : 'border-slate-200 text-slate-600 hover:border-sky-200'
                          }`}
                        >
<span
                            className={`mt-0.5 h-4 w-4 shrink-0 rounded-full border-2 ${
                              picked ? 'border-sky-600 bg-[#2563eb] ring-2 ring-sky-100' : 'border-slate-300'
                            }`}
                          />
                          {option}
</button>
                      );
                    })}
</div>
</fieldset>
              ))}
</div>

<p className="lt-stage-note">{stage === 2 ? `${answers.slice(0, data.analysisCount).filter(Number.isInteger).length} dari ${data.analysisCount} soal analisis dijawab.` : `${answers.slice(data.analysisCount).filter(Number.isInteger).length} dari ${questions.length - data.analysisCount} soal keputusan dijawab.`}</p>
            {stage === 3 &&<section className="mt-6 rounded-xl border border-sky-100 bg-white p-5"><label htmlFor="case-reflection" className="font-semibold">Kesimpulan investigasi</label><p className="mt-2 text-sm">{data.reflectionPrompt} Minimal {data.reflectionMin} karakter; tidak dinilai otomatis.</p><textarea id="case-reflection" rows={5} className="mt-3 w-full rounded-lg border border-slate-300 p-3" disabled={busy} value={reflection} onChange={e =>setReflection(e.target.value)} /></section>}
<div className="mt-6 flex flex-col gap-2">
<div className="flex items-center justify-between gap-3">
              {backButton}
<button
                type="button"
                onClick={stage === 2 ? () =>move(3) : finishAnalysis}
                disabled={busy || !allSeen || (stage === 2 ? !answers.slice(0, data.analysisCount).every(Number.isInteger) : answered< questions.length || reflection.trim().length< data.reflectionMin)}
                className={primary}
              >
                {stage === 2 ? "Lanjut ke Keputusan" : busy ? "Menyimpan..." : "Selesaikan Investigasi"}
</button>
</div>
              {stage === 3 && (!allSeen || answered < questions.length || reflection.trim().length < data.reflectionMin) && (
<p className="text-right text-xs text-amber-700">
                  {!allSeen
                    ? "Tandai semua bukti pada tahap 1 terlebih dahulu."
                    : answered < questions.length
                      ? `Masih ada ${questions.length - answered} soal yang belum dijawab (cek tahap 2 & 3).`
                      : `Kesimpulan kurang ${data.reflectionMin - reflection.trim().length} karakter lagi.`}
</p>
              )}
</div>
</>
        )}

        {stage === 4 && !report &&<div><p>Memuat laporan hasil investigasi...</p><button onClick={()=>{setStorageError('');setReportRetry(v=>v+1);}}>Muat ulang laporan</button></div>}
        {stage === 4 && report && (
<>
<div className="mb-6">
<p className="text-xs font-bold uppercase tracking-wide text-sky-600">Langkah 5 dari 5</p>
<h2 className="mt-2 text-2xl font-bold text-slate-900">Laporan Akhir Investigasi</h2>
<p className="mt-2 text-sm text-slate-500">
                Berikut adalah hasil penyelidikanmu terhadap kasus {data.name}.
</p>
</div>

<div className="grid gap-5 rounded-xl border border-sky-100 bg-white p-6  md:grid-cols-[1fr_200px]">
<div className="flex items-start gap-4">
<img src="/images/step-investigasi.webp" alt="" className="hidden h-20 object-contain sm:block" />
<div>
<span className="rounded-full bg-red-50 px-3 py-1 text-xs font-semibold text-red-600">
                    Hasil Investigasi
</span>
<h3 className="mt-3 text-xl font-bold text-slate-900">{report.verdict}</h3>
<p className="mt-2 text-sm leading-relaxed text-slate-500">{report.verdictText}</p>
</div>
</div>
<div className="rounded-xl bg-sky-50 p-5 text-center">
<p className="text-xs font-semibold text-sky-700">Skor Investigasi</p>
<p className="mt-1 text-3xl font-bold text-sky-800">
                  {correct}
<span className="text-xl text-sky-500">/{previous?.total}</span>
</p>
<span
                  className={`mt-2 inline-block rounded-full px-3 py-1 text-xs font-semibold ${
                    correct / questions.length >= 0.8 ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'
                  }`}
                >
                  {scoreLabel(correct / questions.length * 5)}
</span>
</div>
</div>

<div className="mt-5 grid gap-5 md:grid-cols-2">
<section className="rounded-xl border border-sky-100 bg-white p-6 ">
<h3 className="font-bold text-slate-800">Ringkasan Bukti</h3>
<ul className="mt-3 space-y-2">
                  {report.sum.map((item) =>(
<li key={item} className="flex gap-2 text-sm leading-relaxed text-slate-600">
<span className="font-bold text-sky-600">✓</span>
                      {item}
</li>
                  ))}
</ul>
</section>
<section className="rounded-xl border border-sky-100 bg-white p-6 ">
<h3 className="font-bold text-slate-800">Tindakan yang Tepat</h3>
<ul className="mt-3 space-y-2">
                  {report.act.map((item) =>(
<li key={item} className="flex gap-2 text-sm leading-relaxed text-slate-600">
<span className="font-bold text-sky-600">✓</span>
                      {item}
</li>
                  ))}
</ul>
</section>
</div>

            {questions.length > 0 && (
<section className="mt-5 rounded-xl border border-sky-100 bg-white p-6">
<h3 className="font-bold text-slate-800">Tinjau Jawabanmu</h3>
<div className="mt-4 space-y-3">
                  {questions.map((q, qi) => {
                    const fb = previous?.feedback?.[q.key];
                    const selectedIdx = fb?.selected_answer;
                    const correctIdx = fb?.correct_answer;
                    const isCorrect =
                      Number.isInteger(selectedIdx) &&
                      Number.isInteger(correctIdx) &&
                      selectedIdx === correctIdx;

                    return (
<div
                        key={q.q}
                        className={`rounded-xl border border-l-4 p-4 text-sm ${
                          isCorrect
                            ? 'border-emerald-200 border-l-emerald-500 bg-emerald-50/40'
                            : 'border-slate-200 border-l-rose-400 bg-slate-50/60'
                        }`}
                      >
<div className="flex items-start justify-between gap-3">
<p className="font-semibold text-slate-900">
<span className="mr-2 inline-flex h-6 w-6 items-center justify-center rounded-full bg-white text-xs font-bold text-slate-700 ring-1 ring-slate-200">
                              {qi + 1}
</span>
                            {q.q}
</p>
<span
                            className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                              isCorrect
                                ? 'bg-emerald-100 text-emerald-800'
                                : 'bg-rose-100 text-rose-700'
                            }`}
                          >
                            {isCorrect ? 'Benar' : 'Perlu dicek'}
</span>
</div>

<p className={`mt-2.5 ${isCorrect ? 'font-semibold text-emerald-700' : 'text-rose-700'}`}>
                          Jawabanmu: {q.o[selectedIdx] ?? '-'}
</p>
<p className="mt-0.5 font-semibold text-emerald-700">
                          Jawaban tepat: {q.o[correctIdx] ?? '-'}
</p>
{fb?.explanation && (
<p className="mt-2 rounded-lg bg-white/80 px-3 py-2 text-slate-600 ring-1 ring-slate-200/70">
                            {fb.explanation}
</p>
)}
</div>
                    );
                  })}
</div>
</section>
            )}

<section className="mt-5 rounded-xl border border-slate-200 bg-slate-50 p-6">
<h3 className="font-bold text-slate-800">Pembahasan Singkat</h3>
<p className="mt-2 text-sm leading-7 text-slate-600">{report.disc}</p>
</section>

<section className="mt-5 rounded-xl border border-sky-100 bg-white p-6">
<h3 className="font-bold text-slate-800">Rekomendasi Perbaikan</h3>
<p className="mt-3 text-sm font-semibold text-slate-700">Konsep yang perlu diulang</p>
<ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm text-slate-600">
  {(report.reviewConcepts?.length
    ? report.reviewConcepts
    : ['Tanda bahaya phishing', 'Evaluasi pesan']
  ).map((concept) => (
    <li key={concept}>{concept}</li>
  ))}
</ul>
<div className="mt-4">
  <Link
    to={`/modul/${topic.slug}/materi/1`}
    className="inline-flex items-center rounded-xl border border-sky-200 bg-sky-50 px-4 py-2.5 text-sm font-semibold text-sky-700 transition hover:bg-sky-100"
  >
    Buka kembali materi
  </Link>
</div>
</section>

<div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-end">
<button
                type="button"
                onClick={restart}
                className="rounded-xl border border-sky-200 px-5 py-3 text-sm font-semibold text-sky-700 hover:bg-sky-50"
              >
                Ulangi Investigasi
</button>
<Link
                to={`/modul/${topic.slug}`}
                className="rounded-xl border border-sky-200 px-5 py-3 text-center text-sm font-semibold text-sky-700 hover:bg-sky-50"
              >
                Kembali ke Topik
</Link>
              {topic.has.kuis && (
<Link
                  to={`/modul/${topic.slug}/kuis`}
                  className="rounded-xl bg-[#2563eb] px-5 py-3 text-center text-sm font-semibold !text-white hover:bg-[#1d4ed8]"
                >
                  Lanjut ke Latihan Soal</Link>
              )}
</div>
</>
        )}
</div>
</LearnShell>
  );
}



