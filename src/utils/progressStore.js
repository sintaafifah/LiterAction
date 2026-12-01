import { scoreQuiz } from './rules';

import { supabase } from '../lib/supabase';
let owner = null;
let materials = {};
let cases = {};
let outlines = {};
let remoteLast = null;
let queue = Promise.resolve();
const key = () => `literaction_progress_v3:${owner}`;
export function setProgressAccount(id, rows = {}, sections = {}, last = null) {
  owner = id; cases = {}; materials = rows; outlines = sections; remoteLast = last;
}
export const getOutline = (slug) => outlines[slug]?.map(x => x.title);
export function applyMaterial(slug, row) {
  const keys = outlines[slug]?.map(x => x.key) || [];
  materials[slug] = { parts: row.material_completed ? keys.map((_,i)=>i) : keys.flatMap((k,i)=>row.material_completed_sections.includes(k)?[i]:[]), done: row.material_completed, refl: row.material_reflection || '', at: Date.parse(row.material_completed_at || row.updated_at) };
  applyRemoteLast(slug,row);
}
export function applyRemoteLast(slug,row) {
  const act = {material:'materi',case:'kasus',quiz:'kuis'}[row.last_activity];
  const at = Date.parse(row.updated_at);
  if (act && at >= (remoteLast?.at || 0)) remoteLast={slug,act,at};
}
function rpc(name, args, apply) {
  const id = owner;
  const run = async () => {
    const {data:{session}} = await supabase.auth.getSession();
    if (!id || owner !== id || session?.user.id !== id) throw new Error('Sesi berubah. Silakan masuk kembali.');
    const {data,error} = await supabase.rpc(name,args);
    if(error) throw error;
    if(owner !== id) throw new Error('Sesi berubah.');
    return apply(data);
  };
  const task = queue.then(run);
  queue = task.catch(()=>{});
  return task;
}

const read = () => {
  try {
    if (!owner) return {t:{},last:null};
    const d = JSON.parse(localStorage.getItem(key()) || '{}');
    return d && typeof d === 'object' ? { t: d.t || {}, last: d.last || null } : { t: {}, last: null };
  } catch {
    return { t: {}, last: null };
  }
};
const write = (d) => { try { if (owner) localStorage.setItem(key(), JSON.stringify(d)); } catch { /* storage penuh/diblokir */ } };

export const getRecords = () => {
  const records = read().t;
  for (const slug of Object.keys(materials)) records[slug] = {...(records[slug] || {c:null,a:[]}),m:materials[slug]};
  for (const slug of Object.keys(records)) { delete records[slug].caseDraft; records[slug].c=null; }
  for (const slug of Object.keys(cases)) records[slug]={...(records[slug] || {m:null,a:[]}),...cases[slug]};
  return records;
};
export const getRecord = (slug) => getRecords()[slug] || { m: null, c: null, a: [] };
export const getLast = () => { const local = read().last; return (local?.at || 0) > (remoteLast?.at || 0) ? local : remoteLast; };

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

export const completeMaterialPart = (slug, sectionKey) => rpc('complete_material_section', {p_topic_slug:slug,p_section_key:sectionKey}, row=>{applyMaterial(slug,row);return getRecord(slug);});
export const saveReflection = (slug, text) => rpc('save_material_reflection',{p_topic_slug:slug,p_reflection:text},row=>applyMaterial(slug,row));
export const completeMaterial = (slug, reflection) => rpc('complete_material',{p_topic_slug:slug,p_reflection:reflection},row=>applyMaterial(slug,row));

export function applyCaseDraft(slug,row) {
  cases[slug]={...cases[slug],caseDraft:row.case_draft || {}};
  applyRemoteLast(slug,row);
}
export function applyCaseResult(slug,row) {
  cases[slug]={...cases[slug],c:{...row,done:true,at:Date.parse(row.completed_at),score:Number(row.score),correct:row.correct_count,total:row.total_questions}};
  return cases[slug].c;
}
export const completeCase = (slug,caseId,answers,reflection) => rpc('submit_case_investigation',{p_topic_slug:slug,p_case_id:caseId,p_answers:answers,p_reflection:reflection},row=>{
  const result=applyCaseResult(slug,row);
  cases[slug].caseDraft={}; remoteLast={slug,act:'kasus',at:result.at}; return result;
});
export const fetchCaseReport = (resultId) => rpc('get_case_report',{p_result_id:resultId},row=>row);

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
export const resetAll = () => rpc('reset_learning_progress',{p_confirm:true},()=>{localStorage.removeItem(key());materials={};cases={};remoteLast=null;});
// Draft terpisah dari hasil investigasi yang sudah selesai.
export const saveCaseDraft = (slug,draft) => rpc('save_learning_draft',{p_topic_slug:slug,p_activity:'case',p_draft:draft},row=>applyCaseDraft(slug,row));

export const saveQuizDraft = (slug, draft) => update(slug, r => { r.quizDraft = draft; });
