// The 25 Bank lesson cards from Anushilon v1 (assets/js/lessons.js in the
// static site). Lesson ids are identical to v1's localStorage progress keys,
// so the progress model maps 1:1 onto the lesson_progress table.
// `topic` names the matching row in public.topics when the lesson has a
// practice quiz; lessons without one keep null (v1 cards were placeholders).

export type Lesson = {
  id: string;
  title: string;
  module: string;
  topic: string | null;
};

export const lessonModules = [
  "Mathematics",
  "Reasoning",
  "ICT",
  "English",
  "Banking & GK",
] as const;

export const lessons: Lesson[] = [
  { id: "lesson-number-system", title: "Number System", module: "Mathematics", topic: null },
  { id: "lesson-percentage", title: "Percentage", module: "Mathematics", topic: "Percentage" },
  { id: "lesson-ratio", title: "Ratio & Proportion", module: "Mathematics", topic: null },
  { id: "lesson-profit-loss", title: "Profit & Loss", module: "Mathematics", topic: "Profit & Loss" },
  { id: "lesson-si-ci", title: "Simple & Compound Interest", module: "Mathematics", topic: null },
  { id: "lesson-time-work", title: "Time & Work", module: "Mathematics", topic: "Time & Work" },
  { id: "lesson-speed-distance", title: "Speed, Time & Distance", module: "Mathematics", topic: null },
  { id: "lesson-series", title: "Series", module: "Reasoning", topic: "Series" },
  { id: "lesson-analogy", title: "Analogy", module: "Reasoning", topic: null },
  { id: "lesson-blood", title: "Blood Relations", module: "Reasoning", topic: null },
  { id: "lesson-coding", title: "Coding-Decoding", module: "Reasoning", topic: null },
  { id: "lesson-direction", title: "Direction Sense", module: "Reasoning", topic: null },
  { id: "lesson-seating", title: "Seating Arrangement", module: "Reasoning", topic: "Seating Arrangement" },
  { id: "lesson-ms-office", title: "MS Office Essentials", module: "ICT", topic: null },
  { id: "lesson-internet-email", title: "Internet & Email", module: "ICT", topic: "Internet & Email" },
  { id: "lesson-hardware-software", title: "Hardware & Software", module: "ICT", topic: null },
  { id: "lesson-networking", title: "Networking Basics", module: "ICT", topic: null },
  { id: "lesson-vocab", title: "Vocabulary", module: "English", topic: null },
  { id: "lesson-grammar", title: "Grammar", module: "English", topic: "Grammar" },
  { id: "lesson-comprehension", title: "Comprehension", module: "English", topic: null },
  { id: "lesson-error-detection", title: "Error Detection", module: "English", topic: null },
  { id: "lesson-banking-awareness", title: "Banking Awareness", module: "Banking & GK", topic: "Banking Awareness" },
  { id: "lesson-central-bank", title: "Central Bank Functions", module: "Banking & GK", topic: null },
  { id: "lesson-economy", title: "Bangladesh Economy", module: "Banking & GK", topic: null },
  { id: "lesson-financial-news", title: "Financial News", module: "Banking & GK", topic: null },
];

export const lessonIds = lessons.map((lesson) => lesson.id);
