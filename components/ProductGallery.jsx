"use client";
import { useState } from "react";
import Img from "./Img.jsx";
import ProductArt from "./ProductArt.jsx";

// Large image with thumbnails. Falls back to the category illustration if there are no usable photos.
export default function ProductGallery({ images = [], alt, category }) {
  const [i, setI] = useState(0);
  const art = <ProductArt category={category} className="h-full w-full" />;
  return (
    <div>
      <div className="aspect-[4/3] w-full overflow-hidden rounded-lg border border-line bg-white">
        <Img key={images[i] || "none"} src={images[i]} alt={alt} className="h-full w-full object-contain p-4" fallback={art} />
      </div>
      {images.length > 1 && (
        <ul className="mt-3 flex gap-3" aria-label="Product images">
          {images.map((src, n) => (
            <li key={src}>
              <button type="button" onClick={() => setI(n)} aria-label={`Show image ${n + 1}`} aria-current={n === i}
                className={`h-16 w-20 overflow-hidden rounded-md border bg-white transition ${n === i ? "border-navy ring-2 ring-navy/20" : "border-line hover:border-navy/40"}`}>
                <Img src={src} alt="" className="h-full w-full object-contain p-1" fallback={<ProductArt category={category} className="h-full w-full" />} />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
