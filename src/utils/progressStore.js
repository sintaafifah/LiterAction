import { scoreQuiz, MIN_REFLECTION } from './rules';

const KEY = 'literaction_progress_v2';

const read = () => {
  try {
    const d = JSON.parse(localStorage.getItem(KEY) || '{}');
    return d && typeof d === 'object' ? { t: d.t || {}, last: d.last || null } : { t: {}, last: null };
  } catch {
    return { t: {}, last: null };
  }
};
const write = (d) => { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch { /* storage penuh/diblokir */ } };

export const getRecords = () => read().t;
export const getRecord = (slug) => read().t[slug] || { m: null, c: null, a: [] };
export const getLast = () => read().last;

const update = (slug, fn) => {
  const d = read();
  const rec = d.t[slug] || { m: null, c: null, a: [] };
  rec.a = rec.a || [];
  fn(rec);
  d.t[slug] = rec;
  write(d);
  return rec;
};

export const touch = (slug, act) => { const d = read(); d.last = { slug, act, at: Date.now() }; write(d); };

export const getMaterialParts = (slug) => getRecord(slug).m?.parts || [];

export const completeMaterialPart = (slug, partId, total) =>
  update(slug, (r) => {
    const parts = new Set((r.m?.parts || []).filter(i => Number.isInteger(i) && i >= 0 && i < total));
    if (Number.isInteger(partId) && partId >= 0 && partId < total - 1) parts.add(partId);
    r.m = { ...(r.m || {}), parts: [...parts] };
  });

export const saveReflection = (slug, text) =>
  update(slug, (r) => { r.m = { ...(r.m || {}), refl: text }; });

export const completeMaterial = (slug, total, requiresReflection = true) =>
  update(slug, (r) => {
    if (!Number.isInteger(total) || total < 1) return;
    const parts = new Set(r.m?.parts || []);
    if (Array.from({ length: total - 1 }, (_, i) => i).some(i => !parts.has(i))) return;
    if (requiresReflection && (r.m?.refl || '').trim().length < MIN_REFLECTION) return;
    parts.add(total - 1);
    r.m = { ...r.m, parts: [...parts], done: true, at: r.m?.at || Date.now() };
  });

export const completeCase = (slug, result) =>
  update(slug, (r) => { r.c = { ...(r.c || {}), ...result, done: true, at: Date.now() }; });

export function submitQuiz(slug, questions, answers, reflection = '') {
  let attempt;
  update(slug, (r) => {
    attempt = { id: Date.now(), n: r.a.length + 1, at: Date.now(), answers, reflection, score: scoreQuiz(questions, answers) };
    r.a.push(attempt);
    delete r.quizDraft;
  });
  if (!getAttempt(slug, attempt.id)) throw new Error('Quiz storage failed');
  return attempt;
}

export const getAttempt = (slug, id) => getRecord(slug).a.find((x) => String(x.id) === String(id)) || null;
export const resetAll = () => { localStorage.removeItem(KEY); };
// Draft terpisah dari hasil investigasi yang sudah selesai.
export const saveCaseDraft = (slug, draft) => update(slug, r => { r.caseDraft = draft; });

export const saveQuizDraft = (slug, draft) => update(slug, r => { r.quizDraft = draft; });
