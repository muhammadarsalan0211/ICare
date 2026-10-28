"use client";
import { useEffect, useState } from "react";

// First-visit intro: navy curtain with the logo and a loading line, then it wipes upward (CSS only, ~1.7s).
// layout.js sets <html data-intro="skip"> before paint for repeat visits, reduced motion and automated browsers.
export default function Intro() {
  const [gone, setGone] = useState(false);
  useEffect(() => {
    try { sessionStorage.setItem("icare_intro", "1"); } catch {}
    const t = setTimeout(() => setGone(true), 2700);
    return () => clearTimeout(t);
  }, []);
  if (gone) return null;
  return (
    <div className="intro" aria-hidden>
      <div className="intro-glow" />
      <div className="intro-card">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/logo.svg" alt="" width={1540} height={810} className="h-28 w-auto" />
        <div className="intro-bar"><span /></div>
      </div>
    </div>
  );
}
