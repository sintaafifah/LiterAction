

import { supabase } from '../lib/supabase';
let owner = null;
let materials = {};
let cases = {};
let quizzes = {};
let outlines = {};
let remoteLast = null;
let queue = Promise.resolve();
const key = () => `literaction_progress_v3:${owner}`;
export function setProgressAccount(id, rows = {}, sections = {}, last = null) {
  owner = id; cases = {}; quizzes = {}; materials = rows; outlines = sections; remoteLast = last;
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

export const getRecords = () => {
  const records = {};
  for (const slug of Object.keys(materials)) records[slug] = {...(records[slug] || {c:null,a:[]}),m:materials[slug]};
  for (const slug of Object.keys(records)) { delete records[slug].caseDraft; records[slug].c=null; }
  for (const slug of Object.keys(cases)) records[slug]={...(records[slug] || {m:null,a:[]}),...cases[slug]};
  for (const slug of Object.keys(records)) { delete records[slug].quizDraft; records[slug].a=[]; }
  for (const slug of Object.keys(quizzes)) records[slug]={...(records[slug] || {m:null,c:null}),...quizzes[slug]};
  return records;
};
export const getRecord = (slug) => getRecords()[slug] || { m: null, c: null, a: [] };
export const getLast = () => remoteLast;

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

export function applyQuizDraft(slug,row) {
  quizzes[slug]={a:[],...quizzes[slug],quizDraft:row.quiz_draft || {}};
  applyRemoteLast(slug,row);
}
export function applyQuizAttempt(slug,row,questions=[]) {
  const feedback=Object.entries(row.feedback || {});
  const metadata=Object.fromEntries(questions.map(q=>[q.id,q]));
  const review=feedback.map(([id,f])=>({id,type:f.question_type==='multiple'?'multi':'single',question:f.question,options:f.options,pts:f.points,ans:f.correct_answers,explanation:f.explanation,diff:metadata[id]?.diff || '',concept:metadata[id]?.concept || 'Soal '+id}));
  review.sort((a,b)=> (questions.findIndex(q=>q.id===a.id)+1 || 999)-(questions.findIndex(q=>q.id===b.id)+1 || 999) || a.id.localeCompare(b.id,undefined,{numeric:true}));
  const reflectionQ=questions.find(q=>q.type==='refl');
  if(row.reflection) review.push(reflectionQ || {id:'@reflection',type:'refl',question:'Refleksi pembelajaran'});
  const attempt={id:row.id,n:row.attempt_number,at:Date.parse(row.completed_at),reflection:row.reflection,answers:Object.fromEntries(feedback.map(([id,f])=>[id,f.selected_answers])),review,passingScore:row.passing_score,score:{pct:Number(row.score),earned:row.earned_points,total:row.total_points,correct:row.correct_count,wrong:row.total_questions-row.correct_count,passed:row.passed,items:feedback.map(([id,f])=>({id,ok:f.is_correct})),weak:[...new Set(feedback.filter(([,f])=>!f.is_correct).map(([id])=>metadata[id]?.concept || 'Soal '+id))]}};
  quizzes[slug]={...quizzes[slug],a:[...(quizzes[slug]?.a || []).filter(a=>a.id!==attempt.id),attempt].sort((a,b)=>a.n-b.n)};
  return attempt;
}
export const submitQuiz = (slug,quizId,answers,reflection,questions) => rpc('submit_quiz',{p_topic_slug:slug,p_quiz_id:quizId,p_answers:answers,p_reflection:reflection},row=>{
  const attempt=applyQuizAttempt(slug,row,questions);
  quizzes[slug].quizDraft={}; remoteLast={slug,act:'kuis',at:attempt.at}; return attempt;
});

export const getAttempt = (slug, id) => getRecord(slug).a.find((x) => String(x.id) === String(id)) || null;
export const resetAll = () => rpc('reset_learning_progress',{p_confirm:true},()=>{localStorage.removeItem(key());materials={};cases={};quizzes={};remoteLast=null;});
// Draft terpisah dari hasil investigasi yang sudah selesai.
export const saveCaseDraft = (slug,draft) => rpc('save_learning_draft',{p_topic_slug:slug,p_activity:'case',p_draft:draft},row=>applyCaseDraft(slug,row));

export const saveQuizDraft = (slug,draft) => rpc('save_learning_draft',{p_topic_slug:slug,p_activity:'quiz',p_draft:draft},row=>applyQuizDraft(slug,row));
