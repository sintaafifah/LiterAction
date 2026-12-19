import MainLayout from "../layouts/MainLayout";
import { cloneElement } from "react";
import { Link, Navigate, useLocation, useParams } from "react-router-dom";
import { hasActivity } from "../data/topics";
import { useContent } from "../context/ContentContext";

const ACTIVITY_LABEL = {
  materi: "Materi",
  investigasi: "Investigasi kasus",
  kuis: "Latihan soal",
};

function Notice({ title, text, to, label }) {
  return (
    <MainLayout className="bg-[#f5f9ff]">
    <div className="flex min-h-[55vh] items-center justify-center p-5">
      <div className="max-w-md rounded-2xl border border-sky-100 bg-white p-8 text-center shadow-sm">
        <h1 className="text-xl font-bold text-slate-800">{title}</h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-500">{text}</p>
        <Link
          to={to}
          className="mt-5 inline-block rounded-xl bg-sky-600 px-5 py-3 text-sm font-semibold !text-white hover:bg-sky-700"
        >
          {label}
        </Link>
      </div>
    </div>
    </MainLayout>
  );
}

function TopicRoute({ need, children }) {
  const { id } = useParams();
  const { pathname, search } = useLocation();
  const { resolveTopic, getPillar, loading, error, reload } = useContent();
  const topic = resolveTopic(id);

  if (loading || error) {
    return (
      <MainLayout>
        <div className="flex min-h-[55vh] items-center justify-center">
          {error ? (
            <button onClick={reload}>{error}</button>
          ) : (
            <p>Memuat topik...</p>
          )}
        </div>
      </MainLayout>
    );
  }

  if (!topic) {
    return (
      <Notice
        title="Topik tidak ditemukan"
        text="Topik yang kamu cari tidak ada atau sudah dipindahkan."
        to="/modul"
        label="Kembali ke daftar topik"
      />
    );
  }

  if (id !== topic.slug) {
    return <Navigate to={pathname.replace(`/modul/${id}`, `/modul/${topic.slug}`) + search} replace />;
  }

  if (need && !hasActivity(topic, need)) {
    return (
      <Notice
        title={`${ACTIVITY_LABEL[need]} belum tersedia`}
        text={`${ACTIVITY_LABEL[need]} untuk topik "${topic.title}" (${getPillar(topic.pillar).name}) masih disiapkan. Kamu bisa lanjut ke aktivitas lain yang sudah tersedia.`}
        to={`/modul/${topic.slug}`}
        label="Kembali ke topik"
      />
    );
  }

  return cloneElement(children, { topic, key: topic.slug });
}

export default TopicRoute;