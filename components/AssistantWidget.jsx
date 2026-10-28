"use client";
import { useState, useRef, useEffect } from "react";

export default function AssistantWidget() {
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState([{ role: "assistant", content: "Hi! Ask me about panels, inverters, batteries or how to get a quote." }]);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const end = useRef(null);
  useEffect(() => { end.current?.scrollIntoView({ block: "end" }); }, [msgs, open]);

  async function send(e) {
    e.preventDefault();
    if (!text.trim() || busy) return;
    const next = [...msgs, { role: "user", content: text.trim() }];
    setMsgs(next); setText(""); setBusy(true);
    try {
      const r = await fetch("/api/assistant", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ messages: next.slice(1) }) });
      const d = await r.json();
      setMsgs([...next, { role: "assistant", content: d.reply }]);
    } catch { setMsgs([...next, { role: "assistant", content: "Connection problem. Please try again." }]); }
    setBusy(false);
  }

  return (
    <div className="fixed bottom-4 right-4 z-40">
      {open && (
        <section aria-label="Solar assistant" className="mb-3 flex h-[min(30rem,70vh)] w-[min(22rem,calc(100vw-2rem))] flex-col overflow-hidden rounded-lg border border-line bg-white shadow-2xl">
          <header className="bg-navy px-4 py-3 text-sm font-semibold text-white">Solar assistant</header>
          <div className="flex-1 space-y-2 overflow-y-auto p-3 text-sm" aria-live="polite">
            {msgs.map((m, i) => (
              <p key={i} className={`max-w-[85%] whitespace-pre-wrap rounded-lg px-3 py-2 ${m.role === "user" ? "ml-auto bg-navy text-white" : "bg-surface text-foreground"}`}>{m.content}</p>
            ))}
            {busy && <p className="text-muted">Thinking…</p>}
            <div ref={end} />
          </div>
          <form onSubmit={send} className="flex gap-2 border-t border-line p-2">
            <input value={text} onChange={(e) => setText(e.target.value)} className="input" placeholder="Ask a question…" aria-label="Your question" maxLength={500} />
            <button className="btn-primary !px-3" disabled={busy}>Send</button>
          </form>
        </section>
      )}
      <button type="button" onClick={() => setOpen((o) => !o)} className="btn-accent ml-auto shadow-lg" aria-expanded={open}>
        {open ? "Close" : "Ask the assistant"}
      </button>
    </div>
  );
}
