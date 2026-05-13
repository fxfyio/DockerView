import { useEffect } from "react";

type Combo = {
  key: string;
  meta?: boolean;
  ctrl?: boolean;
  shift?: boolean;
};

export function useHotkey(combo: Combo, handler: (e: KeyboardEvent) => void) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() !== combo.key.toLowerCase()) return;
      if (combo.meta != null && e.metaKey !== combo.meta) return;
      if (combo.ctrl != null && e.ctrlKey !== combo.ctrl) return;
      if (combo.shift != null && e.shiftKey !== combo.shift) return;
      handler(e);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [combo.key, combo.meta, combo.ctrl, combo.shift, handler]);
}
