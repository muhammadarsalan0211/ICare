// An image reference is either a full link (https://...) or a path under /public/images.
export const imgSrc = (p) => (!p ? "" : /^https?:\/\//i.test(p) ? p : `/images/${String(p).replace(/^\/+/, "")}`);
