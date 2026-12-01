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
