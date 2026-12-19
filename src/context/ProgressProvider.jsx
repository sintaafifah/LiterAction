import { useEffect, useState } from 'react';
import { useAuth } from './AuthContext';
import { useContent } from './ContentContext';
import { supabase } from '../lib/supabase';
import { setProgressAccount, applyMaterial, applyCaseDraft, applyCaseResult, applyQuizDraft, applyQuizAttempt, applyRemoteLast } from '../utils/progressStore';

export default function ProgressProvider({children}) {
  const {user,loading} = useAuth();
  const content = useContent();
  if (loading || (user && content.loading)) return <p className="p-8 text-center">Memuat progres...</p>;
  if (user && content.error) return <button onClick={content.reload}>Muat ulang konten</button>;
  return <AccountProgress key={user?.id || 'guest'} id={user?.id || null} topics={content.topics}>{children}</AccountProgress>;
}
function AccountProgress({id,topics,children}) {
  const [ready,setReady] = useState(false);
  const [error,setError] = useState('');
  const [retry,setRetry] = useState(0);
  useEffect(()=>{
    let active=true;
    setProgressAccount(null);
    async function load(){
      if (!id) {if(active)setReady(true);return;}
      const [progress, mats, sections, caseRows, results, quizRows, attempts, quizQuestions] = await Promise.all([
        supabase.from('topic_progress').select('*').eq('user_id',id),
        supabase.from('materials').select('id,topic_id').eq('is_published',true),
        supabase.from('material_sections').select('material_id,section_key,title,sort_order').order('sort_order'),
        supabase.from('case_studies').select('id,topic_id').eq('is_published',true),
        supabase.from('case_results').select('*').eq('user_id',id).order('completed_at'),
        supabase.from('quizzes').select('id,topic_id'),
        supabase.from('quiz_attempts').select('*').eq('user_id',id).order('attempt_number'),
        supabase.from('quiz_questions').select('quiz_id,question_key,question_type,question,difficulty,concept,sort_order').order('sort_order')
      ]);
      for(const result of [progress,mats,sections,caseRows,results,quizRows,attempts,quizQuestions]) if(result.error) throw result.error;
      if(!active)return;
      const outlines={};
      for(const m of mats.data){
        const topic=topics.find(t=>t.id===m.topic_id);
        if(topic) outlines[topic.slug]=[{key:'@intro',title:'Pengantar'},...sections.data.filter(s=>s.material_id===m.id).map(s=>({key:s.section_key,title:s.title.replace(/^Konsep \d+:\s*/, '')})),{key:'@summary',title:'Ringkasan'}];
      }
      setProgressAccount(id,{},outlines);
      for(const row of [...progress.data].sort((a,b)=>Date.parse(a.updated_at)-Date.parse(b.updated_at))){
        const topic=topics.find(t=>t.id===row.topic_id);
        if(topic) { if(outlines[topic.slug])applyMaterial(topic.slug,row); applyCaseDraft(topic.slug,row); applyQuizDraft(topic.slug,row); applyRemoteLast(topic.slug,row); }
      }
      for(const result of results.data){ const c=caseRows.data.find(c=>c.id===result.case_id); const t=topics.find(t=>t.id===c?.topic_id); if(t)applyCaseResult(t.slug,result); }
      for(const row of attempts.data){const q=quizRows.data.find(q=>q.id===row.quiz_id);const t=topics.find(t=>t.id===q?.topic_id);if(t)applyQuizAttempt(t.slug,row,quizQuestions.data.filter(x=>x.quiz_id===q.id).map(x=>({id:x.question_key,type:x.question_type==='reflection'?'refl':x.question_type,question:x.question,diff:x.difficulty,concept:x.concept})));}
      setReady(true);
    }
    load().catch(e=>{if(active)setError(e.message || 'Progres gagal dimuat');});
    return ()=>{active=false;setProgressAccount(null);};
  },[id,topics,retry]);
  if(error)return <div className="p-8 text-center"><p>{error}</p><button onClick={()=>{setError('');setRetry(v=>v+1);}}>Coba lagi</button></div>;
  return ready?children:<p className="p-8 text-center">Memuat progres...</p>;
}
