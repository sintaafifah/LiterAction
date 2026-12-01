import { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import MainLayout from '../layouts/MainLayout';
import { getLast, getRecords } from '../utils/progressStore';
import { useContent } from '../context/ContentContext';
import { getMaterialSteps } from '../data/topicContent';
import { pillarProgress, topicStatus } from '../utils/rules';
import '../styles/home-reference.css';

const base = '/images/home-reference/';
const benefits = [
 ['books','Menambah Pengetahuan','Membantu kamu memahami informasi digital dengan lebih luas dan benar.','#e3effe'],
 ['laptop','Lebih Produktif','Memanfaatkan teknologi untuk belajar, berkarya, dan menyelesaikan tugas dengan efisien.','#e0f7ec'],
 ['shield','Lebih Aman','Mengetahui cara melindungi data pribadi dan menghindari penipuan di dunia digital.','#dcebff'],
 ['team','Siap Berpartisipasi','Menjadi pengguna digital yang bertanggung jawab, aktif, dan positif.','#ece6fd'],
];
const journey = [['books','Materi','Pelajari konsep dengan penjelasan lengkap.'],['detective','Investigasi Kasus','Analisis kasus nyata dan temukan solusinya.'],['check','Latihan Soal','Uji pemahamanmu dengan soal interaktif.']];
const about = [['Misi Kami','Membantu pengguna berpikir kritis, aman, dan bijak saat menggunakan teknologi dan media digital.'],['Cara Belajar','Belajar melalui materi, investigasi kasus, dan latihan soal sesuai ketersediaan setiap topik. Progres materi tersimpan pada akunmu.'],['Empat Pilar','Digital Skills, Digital Culture, Digital Ethics, dan Digital Safety, disusun agar saling melengkapi.']];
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
   if (hash === '#about' || hash === '#pilar') document.getElementById(hash.slice(1))?.scrollIntoView();
 }, [hash]);
 const records=getRecords(); const current=resume(getLast(),records,getTopic); const progress=pillarProgress(PILLARS,TOPICS,records);
 return <MainLayout><div className="lt-home-reference"><div className="w" id="app">
 <div className="heroc"><section className="hero"><div><h1>Pelajari dunia digital dengan cara yang <mark>menyenangkan.</mark></h1><p className="lead" style={{color:'#1f2f4d'}}>Baca materi, selidiki kasus nyata, lalu uji pemahamanmu. Pilih pilar, pilih topik, dan belajar sampai tuntas.</p><div style={{display:'flex',gap:12,flexWrap:'wrap'}}><Link className="btn in" to="/modul/phishing"><svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="#fff"/><path d="M10 8l6 4-6 4z" fill="#4634d9"/></svg>Mulai Belajar</Link><Link className="btn g ing" to="/progress">Lihat Progres</Link></div></div><div className="stage"><Art name="heroart" alt="Maskot belajar di depan laptop dan buku" width={820} height={517} fetchPriority="high"/></div></section></div>
 {current && <div className="box cont" style={{display:'flex',gap:14,alignItems:'center',flexWrap:'wrap'}}><div style={{flex:1}}><b>Lanjutkan belajar</b><div className="mut">{current.topic.title} · terakhir dibuka {new Date(current.at).toLocaleString('id-ID')}</div></div><Link className="btn" to={current.to}>Lanjutkan</Link></div>}
 <section id="lit" className="what"><div className="stg"><Art name="student" alt="Pengguna belajar dengan laptop"/></div><div><Heading>Apa Itu Literasi Digital?</Heading><p>Literasi digital adalah kemampuan untuk mencari, memahami, menilai, dan menggunakan informasi dari dunia digital secara cerdas, aman, dan bertanggung jawab.</p><Link className="btn bgo" to="/artikel/apa-itu-literasi-digital">Baca Artikel ›</Link></div></section>
 <section className="why"><h2>Mengapa Literasi Digital <em>Penting?</em></h2><p className="lead">Membekali kamu dengan pengetahuan, keterampilan, dan sikap bijak dalam menggunakan teknologi di kehidupan sehari-hari.</p><div className="ben">{benefits.map(([img,title,desc,color])=><div key={title}><div className="bl" style={{background:color}}><Art name={img}/></div><h3>{title}</h3><p>{desc}</p></div>)}</div></section>
 <section id="pilar"><div className="pillbox"><Heading>Jelajahi Pilar Literasi Digital</Heading><p className="mut" style={{margin:'0 0 20px'}}>Ketuk kartu pilar untuk menjelajahi topiknya.</p><div className="pgrid">{loading && <p>Memuat pilar...</p>}{error && <button onClick={reload}>{error}</button>}{PILLARS.map((p,i)=>{const list=topicsOfPillar(p.id),g=progress[i];const started=list.some(t=>{const r=records[t.slug];return topicStatus(r,t.has).finished>0 || !!(r?.m?.parts?.length || r?.caseDraft || r?.quizDraft);});return <Link key={p.id} className="pcd" to={`/modul?pilar=${p.id}`}><div className="im"><img src={`${base}pillar-${["skills","culture","ethics","safety"].indexOf(p.id)}.jpeg`} width={720} height={480} alt={p.name} loading="lazy"/><span className="tp">{list.length} topik</span></div><div className="pb2"><h3>{p.name}</h3><p className="qd">{p.tagline}</p><div className="tg">{list.slice(0,2).map(t=><span key={t.slug}>{t.title}</span>)}{list.length>2&&<span>+{list.length-2}</span>}</div><div className="ft2"><div className="pr">{g.done} dari {g.total} topik selesai<i><b style={{width:`${g.pct}%`,background:p.color}}/></i></div><span className="btn">{g.done===g.total?'Lihat':started?'Lanjutkan':'Jelajahi'}</span></div></div></Link>;})}</div></div></section>
 <section id="jr"><Heading>Mulai Perjalanan Belajarmu</Heading><p className="mut" style={{margin:'0 0 24px'}}>Ikuti tiga alur ini untuk belajar secara kritis, aman, dan bijak. Contoh di bawah memakai topik Phishing Detective.</p><div className="jr">{journey.map(([img,title,desc],i)=><div className="journey-item" key={title}>{i>0&&<span className="jx" aria-hidden="true">›</span>}<div className="jc"><Art name={img}/><div><b>{title}</b><span>{desc}</span></div></div></div>)}</div></section>
 <section id="about" className="abt"><Heading>Tentang Kami</Heading><p className="lead abl">LiterAction adalah platform pembelajaran literasi digital yang membantu pengguna memahami dan memanfaatkan teknologi secara cerdas, aman, kritis, dan bertanggung jawab. Pembelajaran dilakukan melalui materi, investigasi kasus, dan latihan soal interaktif.</p><div className="abg">{about.map(([title,desc],i)=><div className="abc" key={title}><span className="abi"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">{i===0?<><circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4"/><path d="M12 12l7-7"/></>:i===1?<><circle cx="11" cy="11" r="6"/><path d="M16 16l4 4"/></>:<><path d="M4 5c3-1 6-1 8 1 2-2 5-2 8-1v13c-3-1-6-1-8 1-2-2-5-2-8-1z"/><path d="M12 6v13"/></>}</svg></span><h3>{title}</h3><p>{desc}</p></div>)}</div></section>
 </div></div></MainLayout>;
}
