import { useCallback, useEffect, useState } from "react";

const KEY = "dv-pinned";

function read(): Set<string> {
  if (typeof window === "undefined") return new Set();
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return new Set();
    const arr = JSON.parse(raw);
    return new Set(Array.isArray(arr) ? arr : []);
  } catch {
    return new Set();
  }
}

function write(set: Set<string>) {
  try {
    localStorage.setItem(KEY, JSON.stringify([...set]));
  } catch {
    /* private mode etc */
  }
}

export function usePinned() {
  const [pinned, setPinned] = useState<Set<string>>(() => read());

  useEffect(() => {
    write(pinned);
  }, [pinned]);

  const toggle = useCallback((name: string) => {
    setPinned((prev) => {
      const next = new Set(prev);
      if (next.has(name)) next.delete(name);
      else next.add(name);
      return next;
    });
  }, []);

  const isPinned = useCallback((name: string) => pinned.has(name), [pinned]);

  const clear = useCallback(() => setPinned(new Set()), []);

  return { pinned, toggle, isPinned, clear };
}
