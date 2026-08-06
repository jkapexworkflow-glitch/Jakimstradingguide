import { useEffect, useState } from "react";

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function useLocalState<T>(key: string, initial: T) {
  const [value, setValue] = useState<T>(initial);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setValue(read<T>(key, initial));
    setHydrated(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      /* storage unavailable */
    }
  }, [key, value, hydrated]);

  return [value, setValue, hydrated] as const;
}

const CHECKS_KEY = "apex:checks";

export function useChecklist() {
  const [checks, setChecks, hydrated] = useLocalState<Record<string, boolean>>(CHECKS_KEY, {});
  const toggle = (id: string) => setChecks((c) => ({ ...c, [id]: !c[id] }));
  const isDone = (id: string) => Boolean(checks[id]);
  const doneCount = (ids: string[]) => ids.filter((id) => checks[id]).length;
  return { checks, toggle, isDone, doneCount, hydrated };
}

export interface JournalEntry {
  id: string;
  date: string;
  book: string;
  setup: string;
  notes: string;
}

export function useJournal() {
  const [entries, setEntries, hydrated] = useLocalState<JournalEntry[]>("apex:journal", []);
  const add = (entry: Omit<JournalEntry, "id" | "date">) =>
    setEntries((e) => [
      { ...entry, id: crypto.randomUUID(), date: new Date().toISOString() },
      ...e,
    ]);
  const remove = (id: string) => setEntries((e) => e.filter((x) => x.id !== id));
  return { entries, add, remove, hydrated };
}

export function useNotes(bookId: string) {
  return useLocalState<string>(`apex:notes:${bookId}`, "");
}
