"use client";
import { createContext, useContext, useEffect, useState, useCallback } from "react";

// Stores only {id, qty}. Prices are always re-read from the database on the server.
const Ctx = createContext(null);
const KEY = "icare_baskets_v2"; // v2: product ids are SKUs (strings), not numbers

export function CartProvider({ children }) {
  const [state, setState] = useState({ cart: [], quote: [] });
  const [ready, setReady] = useState(false);

  // Hydrate from localStorage after mount (server render has no access to it).
  useEffect(() => {
    let s = null;
    try { s = JSON.parse(localStorage.getItem(KEY) || "null"); } catch {}
    queueMicrotask(() => {
      if (s && Array.isArray(s.cart) && Array.isArray(s.quote)) setState(s);
      setReady(true);
    });
  }, []);
  useEffect(() => {
    if (ready) try { localStorage.setItem(KEY, JSON.stringify(state)); } catch {}
  }, [state, ready]);

  const add = useCallback((kind, id, qty = 1) =>
    setState((s) => {
      const list = s[kind];
      const found = list.find((i) => i.id === id);
      const next = found ? list.map((i) => (i.id === id ? { ...i, qty: Math.min(9999, i.qty + qty) } : i)) : [...list, { id, qty }];
      return { ...s, [kind]: next };
    }), []);
  const setQty = useCallback((kind, id, qty) =>
    setState((s) => ({ ...s, [kind]: qty <= 0 ? s[kind].filter((i) => i.id !== id) : s[kind].map((i) => (i.id === id ? { ...i, qty: Math.min(9999, qty) } : i)) })), []);
  const remove = useCallback((kind, id) => setState((s) => ({ ...s, [kind]: s[kind].filter((i) => i.id !== id) })), []);
  const clear = useCallback((kind) => setState((s) => ({ ...s, [kind]: [] })), []);

  return <Ctx.Provider value={{ ...state, ready, add, setQty, remove, clear }}>{children}</Ctx.Provider>;
}

export const useBaskets = () => useContext(Ctx);
