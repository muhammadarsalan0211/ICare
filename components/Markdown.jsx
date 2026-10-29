// Tiny, safe renderer for the simple Markdown used in guides: "## heading", "- list" and paragraphs.
// Everything is rendered as text nodes, so content can never inject HTML.
export default function Markdown({ text = "" }) {
  const blocks = String(text).replace(/\r\n/g, "\n").split(/\n{2,}/).map((b) => b.trim()).filter(Boolean);
  return (
    <div className="space-y-5 text-[1.02rem] leading-relaxed text-foreground/90">
      {blocks.map((b, i) => {
        if (b.startsWith("## ")) return <h2 key={i} className="pt-4 font-display text-2xl font-bold text-navy">{b.slice(3)}</h2>;
        if (b.startsWith("### ")) return <h3 key={i} className="pt-2 font-display text-xl font-bold text-navy">{b.slice(4)}</h3>;
        const lines = b.split("\n");
        if (lines.every((l) => /^[-*] /.test(l))) return <ul key={i} className="list-disc space-y-1.5 pl-6">{lines.map((l, j) => <li key={j}>{l.slice(2)}</li>)}</ul>;
        return <p key={i}>{b}</p>;
      })}
    </div>
  );
}
