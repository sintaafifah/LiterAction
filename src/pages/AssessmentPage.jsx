import { useEffect, useState, useRef } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import MainLayout from '../layouts/MainLayout';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../lib/supabase';
import { Recommendations } from '../components/AssessmentPanel';

export default function AssessmentPage(){
  const {phase}=useParams(); const {user}=useAuth();
  if(!['pre','post'].includes(phase)) return <Navigate to="/progress" replace/>;
  return <Test key={`${user.id}:${phase}`} phase={phase} userId={user.id}/>;
}
function Test({phase,userId}){
  const id=`${phase}-v1`;
  const [state,setState]=useState(null),[error,setError]=useState(''),[retry,setRetry]=useState(0);
  const [answers,setAnswers]=useState({}),[index,setIndex]=useState(0),[busy,setBusy]=useState(false);
  const lock=useRef(false);
  useEffect(()=>{
    let active=true;
    Promise.all([supabase.rpc('get_assessment',{p_id:id}),supabase.from('assessment_attempts').select('*').eq('user_id',userId).eq('assessment_id',id).maybeSingle()]).then(([q,a])=>{
      if(!active)return;
      if(q.error||a.error||q.data?.length!==16){setError('Tes belum dapat dibuka. Untuk evaluasi akhir, selesaikan tes awal dan sembilan materi terlebih dahulu.');return;}
      const saved=a.data?.answers||{};setAnswers(saved);setIndex(Math.max(0,q.data.findIndex(x=>saved[x.question_no]===undefined)));setState({questions:q.data,attempt:a.data});
    });return()=>{active=false;};
  },[id,userId,retry]);
  async function save(next,submit=false,move=0){
    if(lock.current)return;lock.current=true;setBusy(true);setError('');
    try{const {data,error}=await supabase.rpc('save_assessment',{p_id:id,p_answers:next,p_submit:submit});if(error||!data)throw error||new Error('No result');setAnswers(data.answers);setState(s=>({...s,attempt:data}));if(!data.completed_at)setIndex(i=>Math.max(0,Math.min(15,i+move)));}
    catch{setError('Jawaban belum tersimpan. Coba lagi sebelum meninggalkan halaman.');}finally{lock.current=false;setBusy(false);}
  }
  const title=phase==='pre'?'Tes Diagnostik Literasi Digital':'Evaluasi Akhir Literasi Digital';
  const q=state?.questions[index],a=state?.attempt;
  return <MainLayout><div className="as-test"><Link className="as-back" to={phase==='pre'?'/':'/progress'}>‹ Kembali</Link><h1>{title}</h1>
  {error&&<p className="as-error" role="alert">{error}</p>}
  {!state?(error?<><button className="as-secondary" onClick={()=>{setError('');setRetry(n=>n+1);}}>Coba lagi</button> <Link to="/progress">Lihat progres</Link></>:<p>Memuat pertanyaan…</p>):a?.completed_at?<section className="as-panel"><div className="as-body"><h2>Hasil tes</h2><p className="as-result">{Number(a.score).toLocaleString('id-ID')}%</p><p>{a.result.correct_count} dari 16 jawaban benar.</p><Recommendations result={a.result}/>{phase==='post'&&<div className="as-review"><h3>Pembahasan</h3>{a.result.review?.map(r=>{const question=state.questions.find(q=>q.question_no===r.question_no);return <article key={r.question_no}><h4>{r.question_no}. {question.question}</h4><p>Jawabanmu: {question.options[a.answers[r.question_no]]}</p><p>Jawaban tepat: {question.options[r.correct_answer]}</p><p>{r.explanation}</p></article>;})}</div>}<Link className="as-primary" to="/progress">Lihat perkembangan</Link></div></section>:<section className="as-panel"><div className="as-body"><p>Pilih satu jawaban yang paling tepat. Jawaban disimpan setiap kali pilihan berhasil dikirim.</p><div className="as-meta">Pertanyaan {index+1} dari 16 · {Object.keys(answers).length} terjawab</div><progress max="16" value={Object.keys(answers).length}/><fieldset disabled={busy}><legend>{q.question}</legend>{q.options.map((option,i)=><label className="as-option" key={i}><input type="radio" name={`q-${q.question_no}`} checked={answers[q.question_no]===i} onChange={()=>save({...answers,[q.question_no]:i})}/><span>{String.fromCharCode(65+i)}. {option}</span></label>)}</fieldset><div className="as-actions"><button className="as-secondary" disabled={busy||index===0} onClick={()=>setIndex(i=>i-1)}>Sebelumnya</button>{index<15?<button className="as-primary" disabled={busy||answers[q.question_no]===undefined} onClick={()=>setIndex(i=>i+1)}>Selanjutnya</button>:<button className="as-primary" disabled={busy||Object.keys(answers).length!==16} onClick={()=>{if(window.confirm('Kirim tes? Hasil tidak dapat diubah.'))save(answers,true);}}>Kirim tes</button>}</div><p className="as-meta" aria-live="polite">{busy?'Menyimpan…':'Jawaban tersimpan dapat dilanjutkan nanti.'}</p></div></section>}
  </div></MainLayout>;
}
