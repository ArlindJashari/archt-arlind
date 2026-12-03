/**
 * The guest's own recent searches, kept in this browser only (a convenience, never relied on): shown again
 * when they come back to the empty search line. Storage can be missing or blocked, so every access is guarded.
 */

const KEY = "archtaste:recent-searches";
const KEEP = 3;

export const recentSearches = (): string[] => {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    return Array.isArray(raw) ? raw.filter((s): s is string => typeof s === "string").slice(0, KEEP) : [];
  } catch {
    return [];
  }
};

export const clearRecentSearches = () => {
  try {
    localStorage.removeItem(KEY);
  } catch {
    // Storage blocked: there was nothing kept.
  }
};

export const rememberSearch =(line: string) => {
  const clean = line.trim().replace(/\s+/g, " ");
  if (clean.length < 3) return;
  try {
    const rest = recentSearches().filter((s) => s.toLowerCase() !== clean.toLowerCase());
    localStorage.setItem(KEY, JSON.stringify([clean, ...rest].slice(0, KEEP)));
  } catch {
    // Private mode or storage blocked: simply not remembered.
  }
};
