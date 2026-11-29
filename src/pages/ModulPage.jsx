import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import MainLayout from '../layouts/MainLayout';
import { PILLARS, TOPICS, getPillar, isAvailable } from '../data/topics';
import { getRecords } from '../utils/progressStore';
import { topicStatus } from '../utils/rules';
import '../styles/topic-reference.css';
export default function ModulPage(){
 const [params,setParams]=useSearchParams();
 const active=PILLARS.some(p=>p.id===params.get('pilar'))?params.get('pilar'):'semua';
 const [sort,setSort]=useState('pillar'), [availability,setAvailability]=useState('all');
 const records=getRecords();
 const topics=TOPICS.filter(t=>(active==='semua'||t.pillar===active)&&(availability==='all'||(availability==='ready'?isAvailable(t):!isAvailable(t))));
 if(sort==='az')topics.sort((a,b)=>a.title.localeCompare(b.title));
 if(sort==='za')topics.sort((a,b)=>b.title.localeCompare(a.title));
 if(sort==='ready')topics.sort((a,b)=>Number(isAvailable(b))-Number(isAvailable(a)));
 return <MainLayout><div className="topic-reference"><section className="tpi"><div className="tpv"><span className="tps"/><img src="/images/topic-reference/hero.webp" alt="Maskot belajar literasi digital"/></div><div className="tpt"><h1>Jelajahi Seluruh Topik Literasi Digital</h1><p>Literaction mengumpulkan materi, investigasi kasus, dan latihan soal dalam <b>empat pilar yang saling melengkapi</b>. Dari mencari informasi dengan cerdas, memahami budaya online, sampai menjaga etika dan keamanan data.</p><p>Setiap topik dirancang dengan tiga jenis aktivitas yang bisa kamu kerjakan sesuai ketersediaannya. Mulailah dari pilar yang paling kamu butuhkan, atau jelajahi semuanya.</p><div className="tst"><span><b>4</b> pilar</span><span><b>{TOPICS.length}</b> topik</span><span><b>3</b> jenis aktivitas</span></div></div></section>
 <div className="ttabs" aria-label="Filter pilar">{[{id:'semua',name:'Semua Topik'},...PILLARS].map(p=><button key={p.id} type="button" aria-pressed={active===p.id} className={active===p.id?'on':''} onClick={()=>setParams(p.id==='semua'?{}:{pilar:p.id})}>{p.name}<i>{p.id==='semua'?TOPICS.length:TOPICS.filter(t=>t.pillar===p.id).length}</i></button>)}</div>
 <div className="tfl"><label>Urutkan <select value={sort} onChange={e=>setSort(e.target.value)}><option value="pillar">Berdasarkan pilar</option><option value="az">Nama A–Z</option><option value="za">Nama Z–A</option><option value="ready">Siap dipelajari dulu</option></select></label><label>Status <select value={availability} onChange={e=>setAvailability(e.target.value)}><option value="all">Semua</option><option value="ready">Siap dipelajari</option><option value="soon">Segera hadir</option></select></label><span className="tn">{topics.length} topik</span></div>
 <div className="tg3">{topics.map(t=>{const p=getPillar(t.pillar), ready=isAvailable(t), st=topicStatus(records[t.slug],t.has), pi=PILLARS.indexOf(p), ti=TOPICS.filter(x=>x.pillar===t.pillar).indexOf(t); const body=<><span className="ti"><img src={`/images/topic-reference/pillar-${pi}.jpg`} alt="" loading="lazy" style={{transformOrigin:['left top','right bottom','center','right top'][ti%4]}}/><span className="tl" style={{background:p.color}}>{p.name}</span></span><span className="tb"><b>{t.title}</b><span className="ex">{t.summary}</span><span className="ta">Aktivitas: {ready?[t.has.materi&&'Materi',t.has.investigasi&&'Investigasi Kasus',t.has.kuis&&'Latihan Soal'].filter(Boolean).join(', '):'Materi, Investigasi Kasus, Latihan Soal (rencana)'}</span><span className={`chip ${!ready?'no':st.state==='done'?'ok':st.finished?'wa':''}`}>{!ready?'Segera hadir':st.state==='done'?'✓ Selesai':st.finished?`${st.finished} dari ${st.required} aktivitas`:'Belum dimulai'}</span></span></>;return ready?<Link key={t.slug} className="tc" to={`/modul/${t.slug}`}>{body}</Link>:<article key={t.slug} className="tc unavailable">{body}</article>})}</div>{!topics.length&&<p className="empty">Tidak ada topik yang cocok dengan filter ini.</p>}</div></MainLayout>;
}
