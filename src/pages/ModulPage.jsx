import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import LearnShell from '../components/LearnShell';
import { PILLARS, TOPICS, getPillar, isAvailable } from '../data/topics';
import { getRecords } from '../utils/progressStore';
import { topicStatus } from '../utils/rules';
import '../styles/topics.css';

export default function ModulPage() {
  const [params, setParams] = useSearchParams();
  const active = PILLARS.some(p => p.id === params.get('pilar')) ? params.get('pilar') : 'semua';
  const [sort, setSort] = useState('pillar');
  const [availability, setAvailability] = useState('all');
  const records = getRecords();
  const topics = TOPICS.filter(t => (active === 'semua' || t.pillar === active) && (availability === 'all' || (availability === 'ready' ? isAvailable(t) : !isAvailable(t))));
  if (sort === 'az') topics.sort((a,b) => a.title.localeCompare(b.title));
  if (sort === 'za') topics.sort((a,b) => b.title.localeCompare(a.title));
  if (sort === 'ready') topics.sort((a,b) => Number(isAvailable(b))-Number(isAvailable(a)));
  return <LearnShell title="Topik Literasi Digital">
    <div className="lt-topics">
      <section className="lt-topic-intro">
        <div><h2>Jelajahi empat pilar literasi digital</h2><p>Pilih topik yang ingin kamu pelajari melalui materi, investigasi kasus, dan latihan soal yang tersedia.</p><p className="lt-meta">{PILLARS.length} pilar · {TOPICS.length} topik · {TOPICS.filter(isAvailable).length} tersedia</p></div>
        <img src="/images/digital-literacy-boy.webp" alt="" />
      </section>
      <div className="lt-filters" aria-label="Filter pilar">{[{id:'semua',name:'Semua'},...PILLARS].map(p => <button type="button" key={p.id} aria-pressed={active===p.id} onClick={()=>setParams(p.id==='semua'?{}:{pilar:p.id})}>{p.name} ({p.id==='semua'?TOPICS.length:TOPICS.filter(t=>t.pillar===p.id).length})</button>)}</div>
      <div className="lt-toolbar"><p>{topics.length} topik</p><div><label>Urutkan <select value={sort} onChange={e=>setSort(e.target.value)}><option value="pillar">Pilar</option><option value="az">A–Z</option><option value="za">Z–A</option><option value="ready">Tersedia dahulu</option></select></label><label>Status <select value={availability} onChange={e=>setAvailability(e.target.value)}><option value="all">Semua</option><option value="ready">Tersedia</option><option value="soon">Segera hadir</option></select></label></div></div>
      <div className="lt-topic-grid">{topics.map(t=>{
        const pillar=getPillar(t.pillar), ready=isAvailable(t), status=topicStatus(records[t.slug],t.has);
        const pct=status.required?Math.round(status.finished/status.required*100):0;
        return <article className="lt-topic-card" key={t.slug}>
          <img src={`/images/pillar-digital-${t.pillar}.jpg`} alt="" loading="lazy" />
          <div className="lt-card-body"><span className="lt-pillar" style={{color:pillar.color}}>{pillar.name}</span><h3>{t.title}</h3><p>{t.summary}</p><div className="lt-card-bottom"><small>{!ready?'Segera hadir':status.required===3?'Materi, investigasi, latihan':'Materi tersedia'}</small>{ready&&<><div className="lt-progress-label"><span>{status.finished}/{status.required} aktivitas selesai</span><span>{pct}%</span></div><progress value={pct} max={100} aria-label={`Progres ${t.title}`} /><Link to={`/modul/${t.slug}`} className="lt-topic-link">{status.state==='done'?'Pelajari kembali':status.state==='prog'?'Lanjutkan':'Lihat topik'} <span aria-hidden="true">→</span></Link></>}</div></div>
        </article>;
      })}</div>
      {!topics.length&&<p className="lt-empty">Tidak ada topik yang sesuai dengan filter.</p>}
    </div>
  </LearnShell>;
}
