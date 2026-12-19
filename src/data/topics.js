export const PILLARS = [
  { id: 'skills',  name: 'Digital Skills',  color: '#7c3aed', tagline: 'Bagaimana menemukan dan memakai informasi dengan baik?' },
  { id: 'culture', name: 'Digital Culture', color: '#2563eb', tagline: 'Bagaimana komunitas online membentuk perilaku kita?' },
  { id: 'ethics',  name: 'Digital Ethics',  color: '#be185d', tagline: 'Apa yang adil saat kita memakai data dan AI?' },
  { id: 'safety',  name: 'Digital Safety',  color: '#047857', tagline: 'Bagaimana melindungi diri dan orang lain di dunia digital?' },
];

const SUMMARY = {
  "cari": "Pelajari kata kunci, operator pencarian, dan cara menyaring hasil agar menemukan informasi yang tepat.",
  "sumber": "Nilai kredibilitas sebuah sumber: siapa pembuatnya, apa buktinya, dan apa tujuannya.",
  "info": "Susun, simpan, dan beri label informasi agar mudah ditemukan dan dipakai kembali.",
  "komunitas": "Pahami bagaimana grup dan komunitas online membentuk norma, bahasa, dan perilaku anggotanya.",
  "meme": "Bedah bagaimana meme dan tren viral menyebar, dan kapan humor berubah menjadi menyesatkan.",
  "identitas": "Kelola cara kamu menampilkan diri di berbagai platform dan pahami dampaknya.",
  "privasi": "Kenali data pribadi, hak atas data, dan cara memutuskan data apa yang layak dibagikan.",
  "ai": "Pelajari bagaimana AI belajar dari data, mengapa bisa bias, dan cara menilai keadilannya.",
  "jejak": "Telusuri jejak aktif dan pasif yang kamu tinggalkan, lalu rawat reputasi digitalmu.",
  "hakcipta": "Pahami hak cipta, lisensi, dan cara memberi kredit saat memakai karya orang lain.",
  "santun": "Berlatih menyampaikan pendapat dan menanggapi perbedaan dengan santun di ruang online.",
  "kebenaran": "Bertanggung jawab atas informasi yang kamu bagikan dengan memeriksa fakta sebelum menyebarkan.",
  "sandi": "Buat dan kelola kata sandi yang kuat, lalu aktifkan verifikasi dua langkah.",
  "bagi": "Tentukan apa yang aman dibagikan, kepada siapa, dan bagaimana mengatur privasi unggahan.",
  "perangkat": "Kenali perangkat digital, fungsinya, dan cara memakainya dengan tepat untuk belajar dan berkarya.",
  "phishing": "Mengenali dan menangani pesan penipuan yang meminta data pribadi, OTP, atau kata sandi."
};

const t = (slug, pillar, title, legacyId = null, has = {}) => ({
  slug, pillar, title, legacyId,
  summary: SUMMARY[slug] || '',
  has: { materi: false, investigasi: false, kuis: false, ...has },
});

export const TOPICS = [
  t('perangkat', 'skills', 'Mengenal Perangkat Digital', 1, { materi: true }),
  t('cari', 'skills', 'Search Smarter', 2, { materi: true }),
  t('sumber', 'skills', 'Spot the Source'),
  t('info', 'skills', 'Organize Your Info'),
  t('komunitas', 'culture', 'Online Communities', 4, { materi: true }),
  t('meme', 'culture', 'Memes and Trends'),
  t('identitas', 'culture', 'Identity Online'),
  t('privasi', 'ethics', 'Data and Privacy', 8, { materi: true }),
  t('ai', 'ethics', 'AI and Fairness'),
  t('jejak', 'ethics', 'Digital Footprint', 3, { materi: true }),
  t('hakcipta', 'ethics', 'Copyright and Credit', 6, { materi: true }),
  t('santun', 'ethics', 'Respectful Communication'),
  t('kebenaran', 'ethics', 'Truth and Responsibility', 5, { materi: true }),
  t('phishing', 'safety', 'Phishing Detective', 7, { materi: true, investigasi: true, kuis: true }),
  t('sandi', 'safety', 'Strong Passwords', 9, { materi: true }),
  t('bagi', 'safety', 'Safe Sharing'),
];

export const getPillar = (id) => PILLARS.find((p) => p.id === id);
export const getTopic = (slug) => TOPICS.find((x) => x.slug === slug);
export const topicsOfPillar = (pillarId) => TOPICS.filter((x) => x.pillar === pillarId);

export const resolveTopic = (idOrSlug) =>
  getTopic(idOrSlug) || TOPICS.find((x) => x.legacyId !== null && String(x.legacyId) === String(idOrSlug)) || null;

export const isAvailable = (topic) => topic.has.materi || topic.has.investigasi || topic.has.kuis;
export const hasActivity = (topic, kind) => Boolean(topic?.has?.[kind]);