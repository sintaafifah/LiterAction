import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import MainLayout from '../layouts/MainLayout';
import { isAvailable } from '../data/topics';
import { useContent } from '../context/ContentContext';
import { getRecords } from '../utils/progressStore';
import { topicStatus } from '../utils/rules';
import '../styles/topic-reference.css';

function TopicCard({ topic, record }) {
  const { getPillar } = useContent(); const pillar = getPillar(topic.pillar);
  const ready = isAvailable(topic);
  const status = topicStatus(record, topic.has);
  const started = status.finished > 0 || Boolean(record?.m?.parts?.length || record?.m?.refl?.trim() || record?.caseDraft?.stage || Object.keys(record?.quizDraft?.answers || {}).length);
  const activities = [topic.has.materi && 'Materi', topic.has.investigasi && 'Investigasi Kasus', topic.has.kuis && 'Latihan Soal'].filter(Boolean);
  const body = <>
    <span className="ti">
      <img src={`/images/topic-reference/pillar-${["skills","culture","ethics","safety"].indexOf(pillar.id)}.jpg`} alt="" loading="lazy" />
      <span className="tl" style={{ background: pillar.color }}>{pillar.name}</span>
    </span>
    <span className="tb">
      <b>{topic.title}</b>
      <span className="ex">{topic.summary}</span>
      <span className="ta">{ready ? `Aktivitas: ${activities.join(', ')}` : 'Aktivitas belum tersedia'}</span>
      <span className={`chip ${!ready ? 'no' : status.state === 'done' ? 'ok' : started ? 'wa' : ''}`}>
        {!ready ? 'Segera hadir' : status.state === 'done' ? '✓ Selesai' : started ? `Sedang dipelajari · ${status.finished}/${status.required}` : 'Belum dimulai'}
      </span>
    </span>
  </>;
  return ready ? <Link className="tc" to={`/modul/${topic.slug}`}>{body}</Link> : <article className="tc unavailable">{body}</article>;
}

export default function ModulPage() {
  const [params, setParams] = useSearchParams(); const { pillars: PILLARS, topics: TOPICS, loading, error, reload } = useContent();
  const active = PILLARS.some(p => p.id === params.get('pilar')) ? params.get('pilar') : 'semua';
  const [sort, setSort] = useState('pillar');
  const [availability, setAvailability] = useState('all');
  const records = getRecords();
  const filteredTopics = TOPICS.filter(t => (active === 'semua' || t.pillar === active) && (availability === 'all' || (availability === 'ready' ? isAvailable(t) : !isAvailable(t))));
  const topics = [...filteredTopics];
  if (sort === 'az') topics.sort((a, b) => a.title.localeCompare(b.title, 'id'));
  if (sort === 'za') topics.sort((a, b) => b.title.localeCompare(a.title, 'id'));
  if (sort === 'ready') topics.sort((a, b) => Number(isAvailable(b)) - Number(isAvailable(a)));

  return <MainLayout>
    <div className="topic-reference mx-auto w-full max-w-[1440px] px-5 sm:px-7 lg:px-8">
      <section className="tpi">
        <div className="tpv"><span className="tps"/><img src="/images/topic-reference/hero.webp" alt="Maskot belajar literasi digital"/></div>
        <div className="tpt">
          <h1>Jelajahi Seluruh Topik Literasi Digital</h1>
          <p>LiterAction mengumpulkan materi, investigasi kasus, dan latihan soal dalam <b>empat pilar yang saling melengkapi</b>. Dari mencari informasi dengan cerdas, memahami budaya online, sampai menjaga etika dan keamanan data.</p>
          <p>Setiap topik dirancang dengan tiga jenis aktivitas yang bisa kamu kerjakan sesuai ketersediaannya. Mulailah dari pilar yang paling kamu butuhkan, atau jelajahi semuanya.</p>
          <div className="tst"><span><b>{PILLARS.length}</b> pilar</span><span><b>{TOPICS.length}</b> topik</span><span><b>3</b> jenis aktivitas</span></div>
        </div>
      </section>
      <div className="ttabs" aria-label="Filter pilar">
        {[{ id: 'semua', name: 'Semua Topik' }, ...PILLARS].map(p => <button key={p.id} type="button" aria-pressed={active === p.id} className={active === p.id ? 'on' : ''} onClick={() => setParams(p.id === 'semua' ? {} : { pilar: p.id })}>{p.name}<i>{p.id === 'semua' ? TOPICS.length : TOPICS.filter(t => t.pillar === p.id).length}</i></button>)}
      </div>
      <div className="tfl">
        <label>Urutkan <select value={sort} onChange={e => setSort(e.target.value)}><option value="pillar">Berdasarkan pilar</option><option value="az">Nama A–Z</option><option value="za">Nama Z–A</option><option value="ready">Siap dipelajari dulu</option></select></label>
        <label>Status <select value={availability} onChange={e => setAvailability(e.target.value)}><option value="all">Semua</option><option value="ready">Siap dipelajari</option><option value="soon">Segera hadir</option></select></label>
        <span className="tn" role="status">{topics.length} topik</span>
      </div>
      <div className="tg3">{topics.map(topic => <TopicCard key={topic.slug} topic={topic} record={records[topic.slug]} />)}</div>
      {loading && <p className="empty">Memuat topik...</p>}{error && <button onClick={reload}>{error}</button>}{!loading && !error && !topics.length && <p className="empty">Tidak ada topik yang cocok dengan filter ini.</p>}
    </div>
  </MainLayout>;
}

