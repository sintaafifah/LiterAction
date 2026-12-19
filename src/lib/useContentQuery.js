import { useEffect, useState } from "react";

export function useContentQuery(fetcher) {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    let active = true;

    fetcher()
      .then((rows) => {
        if (active) setData(rows);
      })
      .catch((err) => {
        if (!active) return;
        console.error("Content query failed:", err);
        setError("Konten gagal dimuat. Silakan coba kembali.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [fetcher, retry]);

  function reload() {
    setLoading(true);
    setError("");
    setRetry((value) => value + 1);
  }

  return { data, loading, error, reload };
}
