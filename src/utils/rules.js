export const PASS_SCORE = 75;
export const MIN_REFLECTION = 20;

export function topicStatus(rec = {}, needs = { materi: true, investigasi: true, kuis: true }) {
  const attempts = rec.a || [];
  const done = {
    materi: Boolean(rec.m?.done),
    investigasi: Boolean(rec.c?.done),
    kuis: attempts.length > 0,
  };
  const required = Object.keys(needs).filter((k) => needs[k]);
  const finished = required.filter((k) => done[k]).length;
  const best = attempts.length ? Math.max(...attempts.map((x) => x.score.pct)) : null;
  const latest = attempts.length ? attempts[attempts.length - 1].score.pct : null;
  return {
    done, required: required.length, finished,
    state: required.length && finished === required.length ? 'done' : (finished || rec.m?.parts?.length || rec.m?.refl?.trim() || rec.caseDraft?.stage || rec.caseDraft?.seen?.length || Object.keys(rec.quizDraft?.answers || {}).length) ? 'prog' : 'none',
    best, latest, passed: attempts.some(a=>a.score.passed),
  };
}

export function pillarProgress(pillars, topics, records) {
  return pillars.map((p) => {
    const list = topics.filter((x) => x.pillar === p.id && Object.values(x.has).some(Boolean));
    const done = list.filter((x) => topicStatus(records[x.slug], x.has).state === 'done').length;
    return { id: p.id, done, total: list.length, pct: list.length ? Math.round((done / list.length) * 100) : 0 };
  });
}

export function overallProgress(pillars, topics, records) {
  const rows = pillarProgress(pillars, topics, records);
  const done = rows.reduce((n, r) => n + r.done, 0);
  const total = rows.reduce((n, r) => n + r.total, 0);
  return { done, total, pct: total ? Math.round((done / total) * 100) : 0 };
}
