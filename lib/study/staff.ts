import "server-only";
import { createAuthClient } from "@/lib/supabase/server";

// Read models for the staff areas (/admin, /studio). Access is enforced
// twice: RLS in the database (is_admin / is_staff / ownership policies)
// and role guards in the staff layouts and actions.

export type StaffRole = "student" | "instructor" | "admin";
export type QuestionStatus = "draft" | "pending" | "approved" | "rejected";

export type StaffQuestion = {
  id: number;
  topicId: number | null;
  topicName: string | null;
  libraryGroup: string | null;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string | null;
  imageUrl: string | null;
  optionsAreImages: boolean;
  source: string | null;
  status: QuestionStatus;
  createdBy: string | null;
  creatorName: string | null;
  createdAt: string;
};

export async function getMyStaffProfile(): Promise<{
  id: string;
  email: string;
  displayName: string | null;
  role: StaffRole;
} | null> {
  const client = await createAuthClient({ readOnly: true });
  if (!client) return null;
  const {
    data: { user },
  } = await client.auth.getUser();
  if (!user?.email || !user.email_confirmed_at) return null;
  const { data } = await client
    .from("profiles")
    .select("display_name, role")
    .eq("id", user.id)
    .maybeSingle();
  if (!data) return null;
  const profile = data as { display_name: string | null; role: string };
  const role: StaffRole =
    profile.role === "admin" || profile.role === "instructor" ? profile.role : "student";
  return { id: user.id, email: user.email, displayName: profile.display_name, role };
}

type QuestionRowFull = {
  id: number;
  topic_id: number | null;
  library_group: string | null;
  question: string;
  options: unknown;
  correct_index: number;
  explanation: string | null;
  image_url: string | null;
  options_are_images: boolean;
  source: string | null;
  status: string;
  created_by: string | null;
  created_at: string;
};

function toOptions(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value.filter((item): item is string => typeof item === "string");
}

async function topicNameMap(): Promise<Map<number, string>> {
  const client = await createAuthClient({ readOnly: true });
  if (!client) return new Map();
  const { data } = await client.from("topics").select("id, name");
  return new Map((data ?? []).map((t) => [(t as { id: number }).id, (t as { name: string }).name]));
}

async function creatorNameMap(ids: string[]): Promise<Map<string, string>> {
  if (ids.length === 0) return new Map();
  const client = await createAuthClient({ readOnly: true });
  if (!client) return new Map();
  const { data } = await client.from("profiles").select("id, display_name").in("id", ids);
  return new Map(
    (data ?? []).map((p) => [
      (p as { id: string }).id,
      ((p as { display_name: string | null }).display_name ?? "—") as string,
    ]),
  );
}

function mapQuestions(
  rows: QuestionRowFull[],
  topics: Map<number, string>,
  creators: Map<string, string>,
): StaffQuestion[] {
  return rows.map((row) => ({
    id: row.id,
    topicId: row.topic_id,
    topicName: row.topic_id !== null ? (topics.get(row.topic_id) ?? null) : null,
    libraryGroup: row.library_group,
    question: row.question,
    options: toOptions(row.options),
    correctIndex: row.correct_index,
    explanation: row.explanation,
    imageUrl: row.image_url ?? null,
    optionsAreImages: row.options_are_images ?? false,
    source: row.source,
    status: (["draft", "pending", "approved", "rejected"].includes(row.status)
      ? row.status
      : "approved") as QuestionStatus,
    createdBy: row.created_by,
    creatorName: row.created_by ? (creators.get(row.created_by) ?? null) : null,
    createdAt: row.created_at,
  }));
}

const QUESTION_COLUMNS =
  "id, topic_id, library_group, question, options, correct_index, explanation, image_url, options_are_images, source, status, created_by, created_at";

export async function listPendingQuestions(): Promise<StaffQuestion[] | null> {
  const client = await createAuthClient({ readOnly: true });
  if (!client) return null;
  const { data, error } = await client
    .from("questions")
    .select(QUESTION_COLUMNS)
    .eq("status", "pending")
    .order("created_at", { ascending: true })
    .limit(1000);
  if (error || !data) return null;
  const rows = data as unknown as QuestionRowFull[];
  const [topics, creators] = await Promise.all([
    topicNameMap(),
    creatorNameMap([...new Set(rows.map((r) => r.created_by).filter((v): v is string => !!v))]),
  ]);
  return mapQuestions(rows, topics, creators);
}

export async function listAllQuestions(): Promise<StaffQuestion[] | null> {
  const client = await createAuthClient({ readOnly: true });
  if (!client) return null;
  const { data, error } = await client
    .from("questions")
    .select(QUESTION_COLUMNS)
    .order("id", { ascending: false })
    .limit(1000);
  if (error || !data) return null;
  const rows = data as unknown as QuestionRowFull[];
  const topics = await topicNameMap();
  return mapQuestions(rows, topics, new Map());
}

export async function listMyQuestions(userId: string): Promise<StaffQuestion[] | null> {
  const client = await createAuthClient({ readOnly: true });
  if (!client) return null;
  const { data, error } = await client
    .from("questions")
    .select(QUESTION_COLUMNS)
    .eq("created_by", userId)
    .order("created_at", { ascending: false })
    .limit(300);
  if (error || !data) return null;
  const rows = data as unknown as QuestionRowFull[];
  const topics = await topicNameMap();
  return mapQuestions(rows, topics, new Map());
}

export async function getQuestionForEdit(id: number): Promise<StaffQuestion | null> {
  const client = await createAuthClient({ readOnly: true });
  if (!client) return null;
  const { data, error } = await client
    .from("questions")
    .select(QUESTION_COLUMNS)
    .eq("id", id)
    .maybeSingle();
  if (error || !data) return null;
  const topics = await topicNameMap();
  return mapQuestions([data as unknown as QuestionRowFull], topics, new Map())[0] ?? null;
}

export async function listTopicsForForm(): Promise<{ id: number; name: string }[] | null> {
  const client = await createAuthClient({ readOnly: true });
  if (!client) return null;
  const { data, error } = await client.from("topics").select("id, name").order("sort_order");
  if (error || !data) return null;
  return (data as { id: number; name: string }[]).filter((t) => t.name !== "Quick Mix");
}

export type StaffUser = {
  id: string;
  displayName: string | null;
  role: StaffRole;
  createdAt: string;
};

export async function listUsers(): Promise<StaffUser[] | null> {
  const client = await createAuthClient({ readOnly: true });
  if (!client) return null;
  const { data, error } = await client
    .from("profiles")
    .select("id, display_name, role, created_at")
    .order("created_at", { ascending: false })
    .limit(500);
  if (error || !data) return null;
  return (data as { id: string; display_name: string | null; role: string; created_at: string }[]).map(
    (row) => ({
      id: row.id,
      displayName: row.display_name,
      role: (row.role === "admin" || row.role === "instructor" ? row.role : "student") as StaffRole,
      createdAt: row.created_at,
    }),
  );
}

export type AdminOverview = {
  users: number;
  questionsTotal: number;
  pending: number;
  attempts: number;
  enrollments: number;
  duplicateOptionQuestions: number;
  missingExplanation: number;
  aiSource: number;
};

export async function getAdminOverview(): Promise<AdminOverview | null> {
  const client = await createAuthClient({ readOnly: true });
  if (!client) return null;
  const head = { count: "exact" as const, head: true };
  const [users, questions, pending, attempts, enrollments, allRows] = await Promise.all([
    client.from("profiles").select("id", head),
    client.from("questions").select("id", head),
    client.from("questions").select("id", head).eq("status", "pending"),
    client.from("quiz_attempts").select("id", head),
    client.from("enrollments").select("id", head),
    client.from("questions").select("options, explanation, source").limit(2000),
  ]);
  if (allRows.error || !allRows.data) return null;
  let duplicateOptionQuestions = 0;
  let missingExplanation = 0;
  let aiSource = 0;
  for (const row of allRows.data as { options: unknown; explanation: string | null; source: string | null }[]) {
    const options = toOptions(row.options);
    if (new Set(options).size !== options.length) duplicateOptionQuestions += 1;
    if (!row.explanation) missingExplanation += 1;
    if (row.source === "ai") aiSource += 1;
  }
  return {
    users: users.count ?? 0,
    questionsTotal: questions.count ?? 0,
    pending: pending.count ?? 0,
    attempts: attempts.count ?? 0,
    enrollments: enrollments.count ?? 0,
    duplicateOptionQuestions,
    missingExplanation,
    aiSource,
  };
}

export function hasDuplicateOptions(options: string[]): boolean {
  return new Set(options).size !== options.length;
}

export type AuditLogEntry = {
  id: number;
  actorId: string | null;
  actorEmail: string | null;
  actorName: string | null;
  action: string;
  targetType: string;
  targetId: string | null;
  detail: string | null;
  createdAt: string;
};

// The newest 100 audit rows (admin-only in the DB via RLS). Returns null
// when the table is missing or unreadable, like the other admin readers.
export async function listAuditLog(): Promise<AuditLogEntry[] | null> {
  const client = await createAuthClient({ readOnly: true });
  if (!client) return null;
  const { data, error } = await client
    .from("staff_audit_log")
    .select("id, actor_id, actor_email, action, target_type, target_id, detail, created_at")
    .order("created_at", { ascending: false })
    .limit(100);
  if (error || !data) return null;
  const rows = data as unknown as {
    id: number;
    actor_id: string | null;
    actor_email: string | null;
    action: string;
    target_type: string;
    target_id: string | null;
    detail: string | null;
    created_at: string;
  }[];
  const names = await creatorNameMap([
    ...new Set(rows.map((r) => r.actor_id).filter((v): v is string => !!v)),
  ]);
  return rows.map((row) => ({
    id: row.id,
    actorId: row.actor_id,
    actorEmail: row.actor_email,
    actorName: row.actor_id ? (names.get(row.actor_id) ?? null) : null,
    action: row.action,
    targetType: row.target_type,
    targetId: row.target_id,
    detail: row.detail,
    createdAt: row.created_at,
  }));
}
