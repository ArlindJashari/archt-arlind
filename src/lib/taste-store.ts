import type { Answers } from "./taste-engine";

const PROGRESS_KEY = "archtaste:progress";
const RESULT_KEY = "archtaste:result";

export interface StoredResult {
  answers: Answers;
  completedAt: string;
}

// localStorage can throw (private mode, blocked storage); the quiz must keep working without it.
const read = <T,>(key: string): T | null => {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
};
const write = (key: string, value: unknown) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* ignore */
  }
};
const remove = (key: string) => {
  try {
    localStorage.removeItem(key);
  } catch {
    /* ignore */
  }
};

export const loadProgress = () => read<{ answers: Answers; step: number }>(PROGRESS_KEY);
export const saveProgress = (answers: Answers, step: number) => write(PROGRESS_KEY, { answers, step });
export const clearProgress = () => remove(PROGRESS_KEY);

export const loadResult = () => read<StoredResult>(RESULT_KEY);
export const saveResult = (answers: Answers) => write(RESULT_KEY, { answers, completedAt: new Date().toISOString() } satisfies StoredResult);
export const clearResult = () => remove(RESULT_KEY);
