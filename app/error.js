"use client";

export default function Error({ reset }) {
  return (
    <div className="container-x py-20 text-center">
      <h1 className="h-section">Something went wrong</h1>
      <p className="mt-3 text-muted">An unexpected error occurred. Your cart and quote list are safe.</p>
      <button onClick={reset} className="btn-primary mt-6">Try again</button>
    </div>
  );
}
