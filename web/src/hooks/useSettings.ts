import { useCallback, useEffect, useState } from "react";

export type Density = "cozy" | "compact";
export type RefreshInterval = 5 | 15 | 30 | 60 | 0; // 0 = paused
export type ViewMode = "list" | "grid";

export interface Settings {
  refreshInterval: RefreshInterval;
  showHidden: boolean;
  density: Density;
  viewMode: ViewMode;
}

const KEY = "dv-settings";

const DEFAULTS: Settings = {
  refreshInterval: 30,
  showHidden: false,
  density: "cozy",
  viewMode: "list",
};

function read(): Settings {
  if (typeof window === "undefined") return DEFAULTS;
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return DEFAULTS;
    const parsed = JSON.parse(raw);
    return { ...DEFAULTS, ...parsed };
  } catch {
    return DEFAULTS;
  }
}

function write(s: Settings) {
  try {
    localStorage.setItem(KEY, JSON.stringify(s));
  } catch {
    /* private mode etc */
  }
}

export function useSettings() {
  const [settings, setSettings] = useState<Settings>(() => read());

  useEffect(() => {
    write(settings);
  }, [settings]);

  const update = useCallback(<K extends keyof Settings>(key: K, value: Settings[K]) => {
    setSettings((s) => ({ ...s, [key]: value }));
  }, []);

  const reset = useCallback(() => setSettings(DEFAULTS), []);

  return { settings, update, reset };
}
