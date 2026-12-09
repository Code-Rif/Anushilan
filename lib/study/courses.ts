import { lessonVideos } from "./videos";

// Course definitions for /courses. Courses are curated views over the
// existing content (topics, lessons, videos) — no separate content tables.
// The Bangla grammar lectures follow the serial Rif approved (P2A-style
// lecture order, 2026-12-04). Quiz sets never exceed SET_SIZE questions:
// bigger topics are chunked into parts (see data.ts getTopicSets).

export type LectureDef = {
  n: number;
  titleBn: string;
  titleEn: string;
  // Topics whose questions form this lecture's quiz sets, in order.
  topicIds: number[];
  // When set, this lecture takes only a slice of the topic's questions
  // (used to split সমাস across lectures 6 and 7 by halves at runtime).
  half?: "first" | "second";
  // Serial lectures that have a matching embedded video (videos.ts n).
  videoN?: number;
};

export type CourseDef = {
  slug: string;
  category: "bank" | "bcs" | "starter";
  cover: string;
  titleBn: string;
  titleEn: string;
  tagBn: string;
  tagEn: string;
  descBn: string;
  descEn: string;
  learnBn: string[];
  learnEn: string[];
  lectures: LectureDef[];
  includeLessons: boolean; // the 25-lesson track on /lessons
  includeLibrary: boolean; // the MCQ library practice sets
};

export const BANGLA_SERIAL: LectureDef[] = [
  { n: 1, titleBn: "শব্দের শ্রেণিবিভাগ", titleEn: "Classification of Words", topicIds: [8], videoN: 1 },
  { n: 2, titleBn: "ধ্বনি ও বর্ণ", titleEn: "Sounds and Letters", topicIds: [3], videoN: 3 },
  { n: 3, titleBn: "ধ্বনির পরিবর্তন", titleEn: "Sound Changes", topicIds: [167] },
  { n: 4, titleBn: "সন্ধি", titleEn: "Sandhi", topicIds: [4, 18, 19], videoN: 4 },
  { n: 5, titleBn: "প্রকৃতি ও প্রত্যয়", titleEn: "Roots and Affixes", topicIds: [6], videoN: 7 },
  { n: 6, titleBn: "সমাস-১", titleEn: "Samas (Part 1)", topicIds: [5], half: "first", videoN: 5 },
  { n: 7, titleBn: "সমাস-২", titleEn: "Samas (Part 2)", topicIds: [5], half: "second", videoN: 6 },
  { n: 8, titleBn: "সমার্থক শব্দ", titleEn: "Synonyms", topicIds: [81] },
  { n: 9, titleBn: "পদ প্রকরণ", titleEn: "Parts of Speech", topicIds: [7], videoN: 9 },
  { n: 10, titleBn: "বাক্য প্রকরণ", titleEn: "Sentence Structure", topicIds: [1] },
  { n: 11, titleBn: "উপসর্গ, অনুসর্গ, দ্বিরুক্ত শব্দ, যতি চিহ্ন ও ণত্ব-বিধি, ষত্ব-বিধি", titleEn: "Prefixes, Particles and Spelling Rules", topicIds: [139, 75] },
  { n: 12, titleBn: "বাংলা বানানের নিয়ম", titleEn: "Bengali Spelling Rules", topicIds: [78] },
  { n: 13, titleBn: "বাক্য শুদ্ধি ও প্রয়োগ-অপপ্রয়োগ", titleEn: "Sentence Correction and Usage", topicIds: [80, 77] },
];

export const COURSES: CourseDef[] = [
  {
    slug: "bank-job-complete",
    category: "bank",
    cover: "/images/bank-course.webp",
    titleBn: "ব্যাংক জব কমপ্লিট কোর্স",
    titleEn: "Bank Job Complete Course",
    tagBn: "ব্যাংক জব · টার্গেট ব্যাচ",
    tagEn: "Bank Job · Target Batch",
    descBn: "ব্যাংক নিয়োগের বাংলা ব্যাকরণ অংশের পূর্ণ প্রস্তুতি — ধাপে ধাপে পাঠ, ভিডিও লেকচার আর প্রতিটি মডিউল শেষে কুইজ।",
    descEn: "Complete preparation for the Bangla grammar section of bank recruitment — step-by-step lessons, video lectures and a quiz at the end of every module.",
    learnBn: [
      "ধ্বনি, সন্ধি, সমাসসহ ব্যাকরণের সব মূল টপিকে দখল",
      "প্রতিটি টপিকে পরীক্ষার ধাঁচের প্রশ্নে নিজেকে যাচাই",
      "ভুলের খাতায় দুর্বল জায়গাগুলো চিহ্নিত করে পুনরায় অনুশীলন",
    ],
    learnEn: [
      "Master every core grammar topic — sounds, sandhi, samas and more",
      "Test yourself with exam-style questions on every topic",
      "Spot weak areas in your Mistake Notebook and practise them again",
    ],
    lectures: BANGLA_SERIAL,
    includeLessons: true,
    includeLibrary: true,
  },
  {
    slug: "bcs-bangla-foundation",
    category: "bcs",
    cover: "/images/bcs-course.webp",
    titleBn: "BCS বাংলা ব্যাকরণ ফাউন্ডেশন",
    titleEn: "BCS Bangla Grammar Foundation",
    tagBn: "BCS প্রিলিমিনারি · ফাউন্ডেশন ব্যাচ",
    tagEn: "BCS Preliminary · Foundation Batch",
    descBn: "ধ্বনি থেকে সমাস — BCS-এর বাংলা ব্যাকরণের প্রতিটি টপিক সাজানো মডিউলে, লেকচার লাইব্রেরির প্রশ্নসহ।",
    descEn: "From sounds to samas — every BCS Bangla grammar topic in ordered modules, with the lecture library's questions.",
    learnBn: [
      "BCS সিলেবাসের বাংলা ব্যাকরণ অংশ ধারাবাহিকভাবে শেষ করা",
      "অনুশীলন প্রশ্ন — ৩০টি করে ছোট সেটে",
      "লেকচার লাইব্রেরির প্রশ্নে ভিডিওভিত্তিক অনুশীলন",
    ],
    learnEn: [
      "Finish the BCS Bangla grammar syllabus in order",
      "Practice questions — in small sets of at most 30",
      "Video-based practice with the lecture library questions",
    ],
    lectures: BANGLA_SERIAL,
    includeLessons: false,
    includeLibrary: true,
  },
  {
    slug: "free-starter",
    category: "starter",
    cover: "/images/study-hero.webp",
    titleBn: "ফ্রি স্টার্টার কোর্স — ৭ দিনে ব্যাকরণের ভিত্তি",
    titleEn: "Free Starter Course — Grammar Basics in 7 Days",
    tagBn: "শুরু করার জন্য · সম্পূর্ণ ফ্রি",
    tagEn: "For Beginners · Completely Free",
    descBn: "অনুশীলন কেমন, আগে যাচাই করে দেখো — ধ্বনি ও সন্ধি মডিউল সম্পূর্ণ ফ্রি, অ্যাকাউন্ট খুললেই শুরু।",
    descEn: "See how Anushilon works first — the Sounds and Sandhi modules are completely free, start as soon as you sign up.",
    learnBn: [
      "ধ্বনি ও বর্ণের মূল ধারণা পরিষ্কার করা",
      "সন্ধির নিয়ম ধাপে ধাপে আয়ত্ত করা",
      "কুইজ দিয়ে নিজের অগ্রগতি মাপা",
    ],
    learnEn: [
      "Get the basics of sounds and letters clear",
      "Master the rules of sandhi step by step",
      "Measure your progress with quizzes",
    ],
    lectures: BANGLA_SERIAL.filter((l) => l.n === 2 || l.n === 4),
    includeLessons: false,
    includeLibrary: false,
  },
];

export function courseBySlug(slug: string): CourseDef | null {
  return COURSES.find((c) => c.slug === slug) ?? null;
}

// How many video lectures are actually wired into THIS course — the count
// of its lectures whose videoN resolves to a real entry in videos.ts. This
// is the only video count a course page may claim; the site-wide total
// (lessonVideos.length) belongs on site-wide surfaces only.
export function courseVideoCount(course: CourseDef): number {
  const known = new Set(lessonVideos.map((v) => v.n));
  return course.lectures.filter((l) => l.videoN !== undefined && known.has(l.videoN)).length;
}
