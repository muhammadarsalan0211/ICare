"use client";
import { useState } from "react";
import { imgSrc } from "@/lib/images.js";
import ProductArt from "./ProductArt.jsx";

// Plain <img> (the data uses links to many different sites, so no Next image proxy). If the picture is missing or the link
// has died, `fallback` is shown instead. referrerPolicy avoids hot-link blocks that depend on the referring site.
export default function Img({ src, alt = "", className = "", fallback = null, ...rest }) {
  const [failed, setFailed] = useState(false);
  if (!src || failed) return fallback;
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={imgSrc(src)} alt={alt} loading="lazy" decoding="async" referrerPolicy="no-referrer" onError={() => setFailed(true)} className={className} {...rest} />;
}

// A product photo that falls back to the category illustration. fit: "contain" for product shots, "cover" for scenes.
export function ProductImage({ product, index = 0, fit = "contain", className = "" }) {
  const src = product.images?.[index];
  return (
    <Img src={src} alt={product.image_alt || product.name} className={`h-full w-full ${fit === "cover" ? "object-cover" : "object-contain p-3"} ${className}`}
      fallback={<ProductArt category={product.category_slug} className="h-full w-full" />} />
  );
}
