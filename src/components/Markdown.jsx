import { Fragment } from 'react';

// Inline: `kode`, **tebal**, *miring*
function Inline({ text }) {
  const parts = text.split(/(`[^`]+`|\*\*.+?\*\*|\*.+?\*)/g).filter(Boolean);
  return parts.map((part, i) => {
    if (part.startsWith('`')) {
      return (
        <code key={i} className="rounded bg-slate-100 px-1.5 py-0.5 text-[0.9em] text-slate-700">
          {part.slice(1, -1)}
        </code>
      );
    }
    if (part.startsWith('**')) return <strong key={i}>{part.slice(2, -2)}</strong>;
    if (part.startsWith('*')) return <em key={i}>{part.slice(1, -1)}</em>;
    return <Fragment key={i}>{part}</Fragment>;
  });
}

// Mengubah teks markdown sederhana (###, >, 1., -, paragraf) menjadi blok.
function parse(md) {
  const blocks = [];
  let para = [];
  let list = null;
  let quote = null;

  const flush = () => {
    if (para.length) blocks.push({ type: 'p', text: para.join(' ') });
    if (list) blocks.push({ type: list.kind, items: list.items });
    if (quote) blocks.push({ type: 'q', lines: quote });
    para = [];
    list = null;
    quote = null;
  };

  for (const line of md.split('\n')) {
    if (!line.trim()) {
      flush();
      continue;
    }
    let m;
    if ((m = line.match(/^###\s+(.*)/))) {
      flush();
      blocks.push({ type: 'h', text: m[1] });
    } else if ((m = line.match(/^>\s?(.*)/))) {
      if (!quote) {
        flush();
        quote = [];
      }
      quote.push(m[1]);
    } else if ((m = line.match(/^\d+\.\s+(.*)/))) {
      if (!list || list.kind !== 'ol') {
        flush();
        list = { kind: 'ol', items: [] };
      }
      list.items.push(m[1]);
    } else if ((m = line.match(/^[-*]\s+(.*)/))) {
      if (!list || list.kind !== 'ul') {
        flush();
        list = { kind: 'ul', items: [] };
      }
      list.items.push(m[1]);
    } else {
      if (list || quote) flush();
      para.push(line.trim());
    }
  }
  flush();
  return blocks;
}

export default function Markdown({ text }) {
  return (
    <div className="space-y-4 text-[15px] leading-7 text-slate-600">
      {parse(text).map((block, i) => {
        if (block.type === 'h') {
          return (
            <h3 key={i} className="pt-2 text-lg font-bold text-slate-800">
              <Inline text={block.text} />
            </h3>
          );
        }
        if (block.type === 'q') {
          return (
            <blockquote key={i} className="rounded-r-xl border-l-4 border-sky-300 bg-sky-50 px-4 py-3">
              {block.lines.map((line, j) => (
                <p key={j}>
                  <Inline text={line} />
                </p>
              ))}
            </blockquote>
          );
        }
        if (block.type === 'ul' || block.type === 'ol') {
          const Tag = block.type;
          return (
            <Tag
              key={i}
              className={`space-y-1.5 pl-6 ${block.type === 'ul' ? 'list-disc' : 'list-decimal'}`}
            >
              {block.items.map((item, j) => (
                <li key={j}>
                  <Inline text={item} />
                </li>
              ))}
            </Tag>
          );
        }
        return (
          <p key={i}>
            <Inline text={block.text} />
          </p>
        );
      })}
    </div>
  );
}