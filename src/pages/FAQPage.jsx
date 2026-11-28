import MainLayout from "../layouts/MainLayout";
import faq from "../data/faqData";
export default function FAQPage() {
  return <MainLayout><section className="mx-auto max-w-[720px] px-5 py-12">
    <h1 className="font-heading text-3xl font-bold text-slate-900">Pertanyaan yang Sering Diajukan</h1>
    <p className="mt-3 text-slate-600">Informasi tentang cara belajar di LiterAction.</p>
    <div className="mt-8 space-y-3">{faq.map(([question, answer]) => <details key={question} className="rounded-2xl border border-sky-100 bg-white p-5"><summary className="cursor-pointer font-heading font-bold text-slate-900">{question}</summary><p className="mt-3 leading-relaxed text-slate-700">{answer}</p></details>)}</div>
  </section></MainLayout>;
}
