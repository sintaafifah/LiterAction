const PILLAR_META = {
  "digital-ethics": { label: "Digital Ethics", color: "#be185d" },
  "digital-safety": { label: "Digital Safety", color: "#15803d" },
  "digital-skills": { label: "Digital Skills", color: "#6d28d9" },
  "digital-culture": { label: "Digital Culture", color: "#0284c7" },
};

export function normalizePillarKey(raw) {
  const cleaned = String(raw || "")
    .trim()
    .toLowerCase()
    .replace(/[_-]+/g, " ")
    .replace(/\s+/g, " ");

  if (cleaned.includes("ethic") || cleaned.includes("etic")) return "digital-ethics";
  if (cleaned.includes("safety") || cleaned.includes("keamanan")) return "digital-safety";
  if (cleaned.includes("skill") || cleaned.includes("keterampilan")) return "digital-skills";
  if (cleaned.includes("cultur") || cleaned.includes("budaya")) return "digital-culture";
  return cleaned.replace(/\s+/g, "-");
}

export function resolvePillar(rawPillar, contextPillar) {
  const key = normalizePillarKey(contextPillar?.name || rawPillar);
  const preset = PILLAR_META[key];

  return {
    key,
    name: preset?.label || contextPillar?.name || rawPillar || "Literasi Digital",
    color: preset?.color || contextPillar?.color || "#2563eb",
  };
}
