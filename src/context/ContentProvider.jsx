import { useEffect, useState } from "react";
import { fetchPillars, fetchTopics } from "../lib/content";
import { ContentContext } from "./ContentContext";

export default function ContentProvider({ children }) {
  const [pillars, setPillars] = useState([]);
  const [topics, setTopics] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    let active = true;

    Promise.all([fetchPillars(), fetchTopics()])
      .then(([pillarRows, topicRows]) => {
        if (!active) return;

        setPillars(pillarRows);
        setTopics(topicRows);
        setError("");
      })
      .catch((err) => {
        if (!active) return;

        console.error("Content loading failed:", err);
        setError("Konten gagal dimuat. Silakan coba kembali.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [retry]);

  function reload() {
    setLoading(true);
    setError("");
    setRetry((value) => value + 1);
  }

  const value = {
    pillars,
    topics,
    loading,
    error,
    reload,
    getPillar: (id) => pillars.find((p) => p.id === id),
    getTopic: (slug) => topics.find((t) => t.slug === slug),
    topicsOfPillar: (id) => topics.filter((t) => t.pillar === id),
    resolveTopic: (id) =>
      topics.find((t) => t.slug === id) ||
      topics.find(
        (t) => t.legacyId !== null &&
          String(t.legacyId) === String(id)
      ) ||
      null,
  };

  return (
    <ContentContext.Provider value={value}>
      {children}
    </ContentContext.Provider>
  );
}
