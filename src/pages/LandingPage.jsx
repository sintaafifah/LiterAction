import { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import AssessmentPanel from '../components/AssessmentPanel';
import MainLayout from '../layouts/MainLayout';
import { getLast, getRecords } from '../utils/progressStore';
import { useAuth } from '../context/AuthContext';
import { useContent } from '../context/ContentContext';
import { getMaterialSteps } from '../data/topicContent';
import { pillarProgress, topicStatus } from '../utils/rules';
import '../styles/home-reference.css';

const base = '/images/home-reference/';
const benefits = [
 ['books','Berpikir Lebih Kritis','Membiasakan diri memeriksa sumber dan menilai informasi sebelum mempercayainya.','#e3effe'],
 ['laptop','Lebih Produktif','Memanfaatkan teknologi untuk belajar, berkarya, dan menyelesaikan tugas dengan efisien.','#e0f7ec'],
 ['shield','Lebih Aman','Mengetahui cara melindungi data pribadi dan menghindari penipuan di dunia digital.','#dcebff'],
 ['team','Bertanggung Jawab','Menjadi pengguna digital yang bertanggung jawab, aktif, dan positif.','#ece6fd'],
];

function Art({name,alt='',...props}) { return <img src={`${base}${name}.webp`} alt={alt} {...props}/>; }
function Heading({children}) { return <div className="bar-h"><h2>{children}</h2></div>; }
function resume(last,records,getTopic) {
 const topic = last && getTopic(last.slug);
 if (!topic) return null;
 const r = records[topic.slug] || {};
 const s = topicStatus(r,topic.has);
 if (s.state === 'done') return null;
 const root = `/modul/${topic.slug}`;
 const act = last.act === 'kasus' ? 'investigasi' : last.act;
 const next = [act,'materi','investigasi','kuis'].find(k=>topic.has[k] && !s.done[k]);
 if (!next) return null;
 let to = `${root}/${next}`;
 if(next === 'materi') { const steps=getMaterialSteps(topic); const i=steps.findIndex((_,j)=>!(r.m?.parts||[]).includes(j)); to=`${root}/materi/${i<0?1:i+1}`; }
 return {topic,to,at:last.at};
}
export default function LandingPage(){
 const { hash } = useLocation(); const { pillars: PILLARS, topics: TOPICS, getTopic, topicsOfPillar, loading, error, reload } = useContent();
 useEffect(() => {
   if (hash === '#pilar') document.getElementById(hash.slice(1))?.scrollIntoView();
 }, [hash]);
 const {user}=useAuth(); const records=getRecords(); const last=getLast(); const lastTopic=last && getTopic(last.slug); const current=resume(last,records,getTopic); const progress=pillarProgress(PILLARS,TOPICS,records); const materialDone=["perangkat","cari","komunitas","privasi","jejak","hakcipta","kebenaran","phishing","sandi"].filter(slug=>records[slug]?.m?.done).length;
 return <MainLayout><div className="lt-home-reference"><div className="w" id="app">
 <div className="heroc"><section className="hero"><div className="hero-copy"><h1>Cerdas di dunia digital.<br/><span>Kritis dalam setiap keputusan.</span></h1><p className="lead">Pelajari literasi digital, selidiki berbagai bukti dalam simulasi kasus, dan ukur perkembangan pemahamanmu.</p><div className="hero-actions"><Link className="btn" to="/modul">Mulai Belajar</Link><Link className="btn g" to="/progress">Lihat Progres</Link></div></div><div className="stage"><Art name="heroart" alt="Maskot belajar di depan laptop dan buku" width={820} height={517} fetchPriority="high"/></div></section></div>
 {user && <div className="home-recent"><div><span className="recent-label">Aktivitas terakhir</span><strong>{lastTopic ? lastTopic.title : 'Belum ada aktivitas pembelajaran'}</strong></div><Link className="btn g" to={current?.to || (lastTopic ? `/modul/${lastTopic.slug}` : '/modul')}>{current ? 'Lanjutkan Belajar' : lastTopic ? 'Lihat Topik' : 'Mulai Belajar'}</Link></div>}
 <AssessmentPanel home records={records}/>
 <section id="lit" className="what"><div className="stg"><Art name="student" alt="Pengguna belajar dengan laptop"/></div><div><Heading>Apa Itu Literasi Digital?</Heading><p>Literasi digital adalah kemampuan untuk mengakses, memahami, mengevaluasi, dan menggunakan informasi serta teknologi digital secara kritis, aman, etis, dan bertanggung jawab.</p><Link className="btn bgo" to="/artikel/apa-itu-literasi-digital">Baca Artikel ›</Link></div></section>
 <section className="why"><div className="why-intro"><h2>Mengapa Literasi Digital Penting?</h2><p className="lead">Keterampilan penting untuk menghadapi tantangan dunia digital dalam kehidupan sehari-hari.</p></div><div className="ben">{benefits.map(([img,title,desc])=><div key={title}><svg className="benefit-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={{books:'M4 19V5a2 2 0 0 1 2-2h14v16H6a2 2 0 0 0 0 4h14 M8 7h8 M8 11h6',laptop:'M4 17V5h16v12 M2 17h20v3H2z M8 13l3-3 2 2 3-4',shield:'M12 2l8 4v6c0 5-8 10-8 10S4 17 4 12V6z M8 12l3 3 5-6',team:'M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2 M10 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8 M17 4a4 4 0 0 1 0 7 M20 21v-2a4 4 0 0 0-3-4'}[img]}/></svg><h3>{title}</h3><p>{desc}</p></div>)}</div></section>
 <section id="pilar"><div className="pillbox"><Heading>Jelajahi Pilar Literasi Digital</Heading><p className="mut" >Jelajahi materi literasi digital sesuai kebutuhanmu.</p><div className="pgrid">{loading && <p>Memuat pilar...</p>}{error && <button onClick={reload}>{error}</button>}{PILLARS.map((p,i)=>{const list=topicsOfPillar(p.id),g=progress[i];const started=list.some(t=>{const r=records[t.slug];return topicStatus(r,t.has).state!=='none';});return <Link key={p.id} className="pcd" to={`/modul?pilar=${p.id}`}><div className="im"><img src={`${base}pillar-${["skills","culture","ethics","safety"].indexOf(p.id)}.jpeg`} width={720} height={480} alt={p.name} loading="lazy"/><span className="tp">{list.length} topik</span></div><div className="pb2"><h3>{p.name}</h3><p className="qd">{p.tagline}</p><p className="availability">{g.total} dari {list.length} topik tersedia</p><div className="ft2"><div className="pr">{g.done} dari {g.total} topik selesai<i><b style={{width:`${g.pct}%`,background:p.color}}/></i></div><span className="btn">{g.total>0&&g.done===g.total?'Lihat':started?'Lanjutkan':'Jelajahi'}</span></div></div></Link>;})}</div></div></section>
<section className="home-method"><h2>Alur Pembelajaran</h2><p>Kenali kemampuan awal, kembangkan pengetahuan, dan ukur perkembangan belajarmu.</p><ol className="learning-timeline">{[['Tes Diagnostik','Kenali kemampuan awalmu (opsional).'],['Materi','Pelajari konsep literasi digital.'],['Investigasi','Analisis bukti dan ambil keputusan.'],['Latihan Soal','Uji pemahamanmu.'],['Evaluasi Akhir','Ukur perkembangan hasil belajar.']].map(([title,desc],i)=><li key={title}><span className="timeline-number" aria-hidden="true">{i+1}</span><h3>{title}</h3><p>{desc}</p></li>)}</ol></section><section className="home-evaluation"><div className="evaluation-card"><div><h2>Evaluasi Akhir Literasi Digital</h2><p>Ukur perkembangan pemahamanmu setelah belajar. Selesaikan tes awal dan materi prasyarat untuk mengikuti evaluasi akhir.</p></div><div className="evaluation-status"><label htmlFor="evaluation-material">Materi selesai: {materialDone}/9</label><progress id="evaluation-material" value={materialDone} max={9}/><Link className="btn" to="/progress">Lihat Progres dan Evaluasi</Link></div></div></section>
 </div></div></MainLayout>;
}
