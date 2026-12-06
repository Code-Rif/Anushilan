import "server-only";

// Read models for the study features (practice index, quizzes, notebook,
// lessons, dashboard). All access goes through the server Supabase client;
// questions/topics are public-read under RLS, user data is owner-only.
//
// NOTE on duplicates: the database itself is deduped (cleanup-dedupe.sql,
// Dec 2026), but the library groups re-present the same questions grouped
// by lecture, and a few texts legitimately appear under two topics. Reads
// therefore dedupe by question text inside each set, and headline totals
// dedupe across the whole bank — a question is never counted twice.

export * from "./data-practice";
export * from "./data-quiz";
export * from "./data-progress";
