import { supabase } from "./supabase";

async function read(query) {
  const { data, error } = await query;
  if (error) throw error;
  return data;
}

function mapPillar(row) {
  return {
    id: row.id,
    name: row.name,
    color: row.color,
    tagline: row.tagline,
    imageUrl: row.image_url,
  };
}

function mapTopic(row) {
  return {
    id: row.id,
    slug: row.slug,
    pillar: row.pillar_id,
    title: row.title,
    legacyId: row.legacy_id,
    summary: row.summary,
    subtitle: row.subtitle,
    introduction: row.introduction,
    objectives: row.objectives ?? [],
    duration: row.duration,
    has: {
      materi: row.has_material,
      investigasi: row.has_case,
      kuis: row.has_quiz,
    },
  };
}

export async function fetchPillars() {
  const rows = await read(
    supabase
      .from("pillars")
      .select("*")
      .eq("is_published", true)
      .order("sort_order")
  );

  return rows.map(mapPillar);
}

export async function fetchTopics() {
  const rows = await read(
    supabase
      .from("topics")
      .select("*")
      .eq("is_published", true)
      .order("sort_order")
  );

  return rows.map(mapTopic);
}

export async function fetchTopic(idOrSlug) {
  let query = supabase
    .from("topics")
    .select("*")
    .eq("is_published", true);

  if (/^\d+$/.test(String(idOrSlug))) {
    query = query.eq("legacy_id", Number(idOrSlug));
  } else {
    query = query.eq("slug", idOrSlug);
  }

  const row = await read(query.maybeSingle());

  return row ? mapTopic(row) : null;
}

function mapArticle(row) {
  return {
    ...row,
    pillar: row.pillar_id,
    body: row.body ?? [],
  };
}

export async function fetchArticles() {
  const rows = await read(
    supabase
      .from("articles")
      .select("*")
      .eq("is_published", true)
      .order("sort_order")
  );

  return rows.map(mapArticle);
}

export async function fetchArticle(slug) {
  const row = await read(
    supabase
      .from("articles")
      .select("*")
      .eq("is_published", true)
      .eq("slug", slug)
      .maybeSingle()
  );

  return row ? mapArticle(row) : null;
}

export async function fetchGlossary() {
  const rows = await read(
    supabase
      .from("glossaries")
      .select("*")
      .eq("is_published", true)
      .order("sort_order")
  );

  return rows.map((row) => [row.term, row.definition]);
}

export async function fetchFAQs() {
  const rows = await read(
    supabase
      .from("faqs")
      .select("*")
      .eq("is_published", true)
      .order("sort_order")
  );

  return rows.map((row) => [row.question, row.answer]);
}

export async function fetchMaterial(topicId) {
  const material = await read(
    supabase
      .from("materials")
      .select("*")
      .eq("topic_id", topicId)
      .eq("is_published", true)
      .maybeSingle()
  );

  if (!material) return null;

  const sections = await read(
    supabase
      .from("material_sections")
      .select("*")
      .eq("material_id", material.id)
      .order("sort_order")
  );

  return {
    ...material,
    sections,
  };
}

export async function fetchCase(topicId) {
  const row = await read(supabase.from('case_studies').select('*').eq('topic_id',topicId).eq('is_published',true).maybeSingle());
  if (!row) return null;
  const [events, evidence, questions] = await Promise.all([
    read(supabase.from('case_events').select('*').eq('case_id',row.id).order('sort_order')),
    read(supabase.from('case_evidence').select('*').eq('case_id',row.id).order('sort_order')),
    read(supabase.from('case_questions').select('*').eq('case_id',row.id).order('sort_order'))
  ]);
  const ordered = [...questions.filter(q=>q.stage==='analysis'),...questions.filter(q=>q.stage==='decision')];
  if (!events.length || !evidence.length || !ordered.length) throw new Error('Kasus belum lengkap');
  return {id:row.id, version:row.version, name:row.title,intro:row.introduction,story:row.story,events:events.map(e=>({id:e.id,time:e.event_time,title:e.title,description:e.description})),bubbleFrom:row.bubble_from,bubble:row.bubble,reflectionPrompt:row.reflection_prompt,reflectionMin:row.reflection_min_length,analysisCount:ordered.filter(q=>q.stage==='analysis').length,ev:evidence.map(e=>({k:e.evidence_key,t:e.title,time:e.event_time,from:e.source,lines:e.lines})),q:ordered.map(q=>({key:q.question_key,q:q.question,o:q.options,evidence:q.evidence_refs.map(k=>evidence.findIndex(e=>e.evidence_key===k)).filter(i=>i>=0)}))};
}

export async function fetchQuiz(topicId) {
  const quiz = await read(supabase.from('quizzes').select('*').eq('topic_id',topicId).eq('is_published',true).maybeSingle());
  if (!quiz) return null;
  const rows = await read(supabase.from('quiz_questions').select('*').eq('quiz_id',quiz.id).order('sort_order'));
  return {...quiz, questions:rows.map(q=>({id:q.question_key,type:({single:'single',multiple:'multi',reflection:'refl'})[q.question_type],question:q.question,options:q.options,pts:q.points,diff:q.difficulty,concept:q.concept}))};
}
