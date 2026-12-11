'use client';
import { useEffect, useState, useSyncExternalStore } from 'react';

const cache = new Map();

export function useData(path) {
  const [data, setData] = useState(() => cache.get(path) || null);
  useEffect(() => {
    if (cache.has(path)) return undefined;
    let live = true;
    fetch(path).then((r) => r.json()).then((d) => { cache.set(path, d); if (live) setData(d); });
    return () => { live = false; };
  }, [path]);
  return data ?? cache.get(path) ?? null;
}

const QUERY = '(prefers-reduced-motion: reduce)';
const subscribe = (cb) => {
  const m = window.matchMedia(QUERY);
  m.addEventListener('change', cb);
  return () => m.removeEventListener('change', cb);
};

export function useReducedMotion() {
  return useSyncExternalStore(subscribe, () => window.matchMedia(QUERY).matches, () => false);
}
