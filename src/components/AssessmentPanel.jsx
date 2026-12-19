import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useContent } from '../context/ContentContext';
import { supabase } from '../lib/supabase';
import '../styles/assessment.css';

const required = ['perangkat','cari','komunitas','privasi','jejak','hakcipta','kebenaran','phishing','sandi'];
const pillars = [['skills','Digital Skills'],['culture','Digital Culture'],['ethics','Digital Ethics'],['safety','Digital Safety']];
const pct = n => Number(n).toLocaleString('id-ID', {maximumFractionDigits:2});
export function Recommendations({result}) {
  const {getTopic} = useContent();
  const slugs = result?.recommendations || [];
  return <div className="as-recs"><h3>Rekomendasi pembelajaran</h3>{slugs.length ? <ul>{slugs.map(slug => <li key={slug}><Link to={`/modul/${slug}`}>{getTopic(slug)?.title || slug} <span aria-hidden="true">›</span></Link></li>)}</ul> : <p>Tidak ada topik prioritas berdasarkan jawaban tes ini. Kamu tetap dapat menjelajahi seluruh materi.</p>}</div>;
}
export default function AssessmentPanel({home=false,records}) {
  const {user,loading} = useAuth();
  return loading ? null : <Panel key={user?.id || 'guest'} user={user} home={home} records={records}/>;
}
function Panel({user,home,records}) {
  const [data,setData] = useState(null);
  const [error,setError] = useState(false);
  const [retry,setRetry] = useState(0);
  useEffect(()=>{
    if(!user) return;
    let active=true;
    supabase.from('assessment_attempts').select('*').eq('user_id',user.id).then(({data,error})=>{if(active){setData(data);setError(Boolean(error));}});
    return ()=>{active=false;};
  },[user,retry]);
  const pre=data?.find(a=>a.assessment_id==='pre-v1');
  const post=data?.find(a=>a.assessment_id==='post-v1');
  const done=required.filter(slug=>records?.[slug]?.m?.done).length;
  const ready=done===required.length;
  const heading = !home ? 'Perkembangan Literasi Digital' : post?.completed_at ? 'Perkembangan Literasi Digitalmu' : pre?.completed_at ? ready ? 'Siap mengikuti evaluasi akhir?' : 'Hasil Tes Diagnostikmu' : 'Seberapa baik literasi digitalmu?';
  return <section className={`as-panel ${home?'as-home':''}`}>
    {home && <img className="as-art" src="/images/home-reference/check.webp" alt=""/>}
    <div className="as-body"><h2>{heading}</h2>
    {user && error ? <><p role="alert">Hasil tes belum dapat dimuat.</p><button className="as-secondary" onClick={()=>{setError(false);setRetry(n=>n+1);}}>Coba lagi</button></> : user && !data ? <p>Memuat hasil tes…</p> : !pre?.completed_at ? <><p>Kenali pemahaman awalmu pada empat pilar literasi digital dan temukan materi yang perlu diprioritaskan.</p><p className="as-meta">Opsional · 16 pertanyaan · sekitar 10–15 menit</p><Link className="as-primary" to="/assessment/pre">{pre?'Lanjutkan tes':user?'Mulai tes diagnostik':'Masuk untuk memulai tes'}</Link></> : home ? <><p>{post?.completed_at?'Lihat perkembangan pemahamanmu setelah mengikuti pembelajaran.':ready?'Materi prasyarat selesai. Kamu dapat mengikuti evaluasi akhir.':'Tes awal telah selesai. Lanjutkan belajar untuk meningkatkan pemahamanmu.'}</p>{!post?.completed_at&&!ready&&<div className="as-home-progress"><label htmlFor="home-material-progress">Progres materi: {done}/{required.length}</label><progress id="home-material-progress" value={done} max={required.length}/></div>}<Link className="as-primary" to={ready&&!post?.completed_at?"/assessment/post":"/progress"}>{post?.completed_at?"Lihat perkembangan":ready?"Mulai evaluasi akhir":"Lihat hasil dan rekomendasi"}</Link>{ready&&!post?.completed_at&&<Link className="as-secondary" to="/progress">Lihat hasil tes awal</Link>}</> : <>
    <div className="as-scores"><div>Tes awal<strong>{pct(pre.score)}%</strong></div><div>Tes akhir<strong>{post?.completed_at?`${pct(post.score)}%`:'—'}</strong></div><div>Perubahan (poin persentase)<strong>{post?.completed_at?`${Number(post.score)>Number(pre.score)?'+':''}${pct(Number(post.score)-Number(pre.score))}`:'—'}</strong></div></div>
    <div className="as-bars"><p className="as-meta">Abu-abu: tes awal{post?.completed_at?' · Biru: tes akhir':''}</p>{pillars.map(([id,name])=><div key={id}><h3>{name}</h3>{[pre,...(post?.completed_at?[post]:[])].map((a,i)=><div className="as-bar-row" key={a.assessment_id}><div className="as-track"><div style={{width:`${a.result?.pillar_scores?.[id]||0}%`}} className={i?'as-after':'as-before'}/></div><span>{a.result?.pillar_scores?.[id]||0}%</span></div>)}</div>)}</div>
    <Recommendations result={(post?.completed_at?post:pre).result}/>
    {post?.completed_at?<Link className="as-secondary" to="/assessment/post">Lihat pembahasan tes akhir</Link>:<><p>{done} dari 9 materi prasyarat selesai.</p>{ready?<Link className="as-primary" to="/assessment/post">{post?'Lanjutkan evaluasi':'Mulai evaluasi akhir'}</Link>:<Link className="as-secondary" to="/modul">Lanjutkan pembelajaran</Link>}</>}
    </>}
    </div></section>;
}
