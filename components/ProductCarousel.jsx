"use client";
import { Children, useEffect, useRef } from "react";

// Drag / swipe / arrow-button carousel with scroll snapping and a progress bar. Items arrive as children.
// Edge state and progress are written straight to the DOM (no React state), so scrolling never re-renders.
export default function ProductCarousel({ children }) {
  const scroller = useRef(null), bar = useRef(null), prev = useRef(null), next = useRef(null);
  const drag = useRef({ on: false, x: 0, left: 0, moved: false });

  useEffect(() => {
    const el = scroller.current;
    const update = () => {
      const max = el.scrollWidth - el.clientWidth;
      const p = max > 0 ? el.scrollLeft / max : 0;
      bar.current.style.transform = `scaleX(${Math.max(0.12, Math.min(1, el.clientWidth / el.scrollWidth + p * (1 - el.clientWidth / el.scrollWidth)))})`;
      prev.current.disabled = el.scrollLeft < 4;
      next.current.disabled = el.scrollLeft > max - 4;
    };
    update();
    el.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => { el.removeEventListener("scroll", update); window.removeEventListener("resize", update); };
  }, []);

  const go = (dir) => scroller.current.scrollBy({ left: dir * scroller.current.clientWidth * 0.8, behavior: "smooth" });
  const down = (e) => { if (e.pointerType !== "mouse") return; drag.current = { on: true, x: e.clientX, left: scroller.current.scrollLeft, moved: false }; };
  const move = (e) => {
    const d = drag.current;
    if (!d.on) return;
    const dx = e.clientX - d.x;
    if (Math.abs(dx) > 5) { d.moved = true; scroller.current.style.scrollSnapType = "none"; scroller.current.style.cursor = "grabbing"; }
    if (d.moved) scroller.current.scrollLeft = d.left - dx;
  };
  const up = () => {
    const el = scroller.current;
    drag.current.on = false;
    el.style.scrollSnapType = ""; el.style.cursor = "";
  };
  // A drag must not count as a click on a card link.
  const swallowClick = (e) => { if (drag.current.moved) { e.preventDefault(); e.stopPropagation(); drag.current.moved = false; } };

  const arrow = "inline-flex h-11 w-11 items-center justify-center rounded-full border border-navy/20 bg-white text-navy transition hover:border-navy hover:bg-navy hover:text-white disabled:pointer-events-none disabled:opacity-30";
  return (
    <div>
      <div className="mb-5 flex items-center justify-between gap-6">
        <div className="h-1 flex-1 overflow-hidden rounded-full bg-navy/10"><div ref={bar} className="h-full origin-left rounded-full bg-gradient-to-r from-navy to-accent transition-transform duration-200" style={{ transform: "scaleX(0.25)" }} /></div>
        <div className="flex gap-2">
          <button ref={prev} type="button" onClick={() => go(-1)} aria-label="Previous products" className={arrow}><svg viewBox="0 0 20 20" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M12 4l-6 6 6 6" /></svg></button>
          <button ref={next} type="button" onClick={() => go(1)} aria-label="Next products" className={arrow}><svg viewBox="0 0 20 20" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M8 4l6 6-6 6" /></svg></button>
        </div>
      </div>
      <div ref={scroller} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerLeave={up} onClickCapture={swallowClick}
        className="-mx-5 flex snap-x snap-mandatory gap-5 overflow-x-auto px-5 pb-4 [scrollbar-width:none] sm:-mx-8 sm:px-8 lg:-mx-10 lg:px-10 [&::-webkit-scrollbar]:hidden">
        {Children.map(children, (c) => <div className="flex w-[17.5rem] shrink-0 snap-start select-none sm:w-[18.5rem] [&>*]:w-full">{c}</div>)}
      </div>
    </div>
  );
}
