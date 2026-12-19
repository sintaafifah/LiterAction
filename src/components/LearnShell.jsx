import MainLayout from "../layouts/MainLayout";

// Compatibility wrapper for existing learning pages; no global sidebar.
export default function LearnShell({ title, children }) {
  return (
    <MainLayout className="bg-[#f5f9ff] text-slate-700">
      <div className="mx-auto max-w-[1080px] px-4 sm:px-5 py-6 sm:py-8">
        <header className="mb-6">
          <h1 className="font-heading text-2xl sm:text-3xl font-bold text-slate-800">{title}</h1>
        </header>
        {children}
      </div>
    </MainLayout>
  );
}
