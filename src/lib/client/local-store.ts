"use client";

import { useCallback, useSyncExternalStore } from "react";

/**
 * Kho nhỏ trên localStorage, đồng bộ giữa các component và các tab.
 * Mọi truy cập localStorage bọc try/catch (chế độ ẩn danh / bị chặn vẫn chạy, chỉ không nhớ).
 */
const listeners = new Map<string, Set<() => void>>();
const cache = new Map<string, { raw: string | null; value: unknown }>();

function read<T>(key: string, fallback: T): T {
  let raw: string | null = null;
  try {
    raw = window.localStorage.getItem(key);
  } catch {
    return (cache.get(key)?.value as T) ?? fallback;
  }
  const c = cache.get(key);
  if (c && c.raw === raw) return c.value as T;
  let value: T = fallback;
  try {
    value = raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    value = fallback;
  }
  cache.set(key, { raw, value });
  return value;
}

function write<T>(key: string, value: T) {
  const raw = JSON.stringify(value);
  cache.set(key, { raw, value });
  try {
    window.localStorage.setItem(key, raw);
  } catch {
    /* bỏ qua: trình duyệt chặn lưu trữ */
  }
  listeners.get(key)?.forEach((l) => l());
}

if (typeof window !== "undefined") {
  window.addEventListener("storage", (e) => {
    if (e.key && listeners.has(e.key)) listeners.get(e.key)!.forEach((l) => l());
  });
}

export function useLocalStore<T>(key: string, fallback: T): [T, (updater: (prev: T) => T) => void] {
  const subscribe = useCallback(
    (cb: () => void) => {
      if (!listeners.has(key)) listeners.set(key, new Set());
      listeners.get(key)!.add(cb);
      return () => listeners.get(key)!.delete(cb);
    },
    [key],
  );
  const value = useSyncExternalStore(
    subscribe,
    () => read(key, fallback),
    () => fallback,
  );
  const set = useCallback((updater: (prev: T) => T) => write(key, updater(read(key, fallback))), [key, fallback]);
  return [value, set];
}
