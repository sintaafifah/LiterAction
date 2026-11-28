import { scoreQuiz } from './rules';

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
    const parts = new Set(r.m?.parts || []);
    parts.add(Number(partId));
    const allDone = parts.size >= total;
    r.m = {
      ...(r.m || {}),
      parts: [...parts],
      done: allDone || Boolean(r.m?.done),
      at: allDone ? r.m?.at || Date.now() : r.m?.at,
    };
  });

export const saveReflection = (slug, text) =>
  update(slug, (r) => { r.m = { ...(r.m || {}), refl: text }; });

export const completeMaterial = (slug) =>
  update(slug, (r) => { r.m = { ...(r.m || {}), done: true, at: Date.now() }; });

export const completeCase = (slug, result) =>
  update(slug, (r) => { r.c = { ...(r.c || {}), ...result, done: true, at: Date.now() }; });

export function submitQuiz(slug, questions, answers, reflection = '') {
  let attempt;
  update(slug, (r) => {
    attempt = { id: Date.now(), n: r.a.length + 1, at: Date.now(), answers, reflection, score: scoreQuiz(questions, answers) };
    r.a.push(attempt);
  });
  return attempt;
}

export const getAttempt = (slug, id) => getRecord(slug).a.find((x) => String(x.id) === String(id)) || null;
export const resetAll = () => write({ t: {}, last: null });