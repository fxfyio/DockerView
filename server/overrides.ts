import { readFileSync, statSync } from "node:fs";

export interface OverrideEntry {
  name?: string;
  description?: string;
  group?: string;
  url?: string;
  scheme?: string;
  port?: number;
  icon?: string;
  hidden?: boolean;
}

export type Overrides = Record<string, OverrideEntry>;

let cache: { data: Overrides; mtime: number; path: string } | null = null;

export function loadOverrides(path: string): Overrides {
  try {
    const stat = statSync(path);
    if (cache && cache.path === path && cache.mtime === stat.mtimeMs) {
      return cache.data;
    }
    const raw = readFileSync(path, "utf8");
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return {};
    }
    const data = parsed as Overrides;
    cache = { data, mtime: stat.mtimeMs, path };
    return data;
  } catch {
    return {};
  }
}
