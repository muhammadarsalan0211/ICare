"use client";

// Last-resort boundary for errors in the root layout (header/footer), so visitors see a message, not a blank 500.
export default function GlobalError({ reset }) {
  return (
    <html lang="en">
      <body style={{ fontFamily: "system-ui, sans-serif", display: "grid", placeItems: "center", minHeight: "100vh", margin: 0, background: "#0a1830", color: "#fff", textAlign: "center", padding: "1.5rem" }}>
        <div>
          <h1 style={{ fontSize: "1.75rem", margin: 0 }}>We hit a problem loading this page</h1>
          <p style={{ opacity: 0.75 }}>Please try again in a moment.</p>
          <button onClick={reset} style={{ marginTop: "1rem", padding: "0.75rem 1.5rem", borderRadius: "999px", border: 0, background: "#f5a712", fontWeight: 700, cursor: "pointer" }}>Try again</button>
        </div>
      </body>
    </html>
  );
}
