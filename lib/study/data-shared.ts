import "server-only";
import { createAuthClient } from "@/lib/supabase/server";

// Shared row types and read helpers for the study read models.
// Split out of data.ts (2026-12-06 refactor); data.ts remains the public
// entry point and re-exports the full API.

export type QuizQuestion = {
  id: number;
  question: string;
  options: string[];
};

export type QuestionRow = {
  id: number;
  topic_id: number | null;
  library_group: string | null;
  question: string;
  options: unknown;
};

export function toOptions(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value.filter((item): item is string => typeof item === "string");
}

export function dedupeByText<T extends { question: string }>(rows: T[]): T[] {
  const seen = new Set<string>();
  const out: T[] = [];
  for (const row of rows) {
    if (seen.has(row.question)) continue;
    seen.add(row.question);
    out.push(row);
  }
  return out;
}

export function shuffled<T>(rows: T[]): T[] {
  const copy = [...rows];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

// Embedded one-to-one joins come back typed as arrays without generated
// database types; at runtime they are single objects. Normalize both.
export function firstOf(value: unknown): Record<string, unknown> | null {
  if (Array.isArray(value)) return (value[0] as Record<string, unknown>) ?? null;
  if (value && typeof value === "object") return value as Record<string, unknown>;
  return null;
}

export async function readClient() {
  return createAuthClient({ readOnly: true });
}
