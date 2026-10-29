"use client";
import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import Img from "./Img.jsx";
import { imgSrc } from "@/lib/images.js";

// Image grid with a full-screen viewer (arrow keys and Escape work; focus stays on the dialog).
export default function ProjectGallery({ images = [], title }) {
  const [open, setOpen] = useState(null);
  const step = useCallback((d) => setOpen((i) => (i === null ? i : (i + d + images.length) % images.length)), [images.length]);
  useEffect(() => {
    if (open === null) return;
    const key = (e) => { if (e.key === "Escape") setOpen(null); if (e.key === "ArrowRight") step(1); if (e.key === "ArrowLeft") step(-1); };
    window.addEventListener("keydown", key);
    document.documentElement.classList.add("lenis-stopped");
    return () => { window.removeEventListener("keydown", key); document.documentElement.classList.remove("lenis-stopped"); };
  }, [open, step]);
  if (!images.length) return null;
  const btn = "absolute top-1/2 inline-flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 text-2xl text-white backdrop-blur hover:bg-white/25";
  return (
    <>
      <ul className="grid grid-cols-2 gap-3 md:grid-cols-3">
        {images.map((src, i) => (
          <li key={src} className="overflow-hidden rounded-xl bg-surface">
            <button type="button" onClick={() => setOpen(i)} aria-label={`Open image ${i + 1} of ${images.length}`} className="group block aspect-[3/2] w-full">
              <Img src={src} alt={`${title}, photo ${i + 1}`} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" fallback={<div className="h-full w-full bg-gradient-to-br from-navy-700 to-ink" />} />
            </button>
          </li>
        ))}
      </ul>
      <AnimatePresence>
        {open !== null && (
          <motion.div role="dialog" aria-modal="true" aria-label={`${title} image viewer`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}
            className="fixed inset-0 z-[90] flex items-center justify-center bg-ink/95 p-4" onClick={() => setOpen(null)}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={imgSrc(images[open])} alt={`${title}, photo ${open + 1}`} referrerPolicy="no-referrer" className="max-h-[85vh] max-w-full rounded-lg object-contain" onClick={(e) => e.stopPropagation()} />
            <button type="button" aria-label="Close" onClick={() => setOpen(null)} className="absolute right-4 top-4 inline-flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white backdrop-blur hover:bg-white/25">✕</button>
            {images.length > 1 && <>
              <button type="button" aria-label="Previous image" onClick={(e) => { e.stopPropagation(); step(-1); }} className={`${btn} left-4`}>‹</button>
              <button type="button" aria-label="Next image" onClick={(e) => { e.stopPropagation(); step(1); }} className={`${btn} right-4`}>›</button>
            </>}
            <p className="absolute bottom-4 left-1/2 -translate-x-1/2 text-sm text-white/70">{open + 1} / {images.length}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
