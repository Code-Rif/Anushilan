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
  // Track heading rendered above this lecture when it opens a new track
  // section inside a multi-track course (e.g. the Petrobangla course).
  section?: { bn: string; en: string };
};

export type CourseDef = {
  slug: string;
  category: "bank" | "bcs" | "starter" | "petrobangla";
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

// Petrobangla 2026 combined-circular course. Only modules whose topics
// hold real approved questions are wired (verified against the live DB,
// 2026-12-09) — no shell modules. Four sections: the general track
// (Administration / IBA pattern), a finance track (IBA), the technical
// track (BUET — CSE/IT starter plus EEE/Mechanical fundamentals revision)
// and a separate SAE (diploma-level) section.
// Medium rule (Rif, 2026-12-09): the IBA paper asks math and GK in
// English, so the general track wires ONLY English-medium topics for
// those parts (math 9, 10, 11 and the dedicated English topics 175-179;
// GK 185-187, 191-194; science 188; ICT 189) — never the Bangla-medium
// BCS pools, which stay wired in the BCS/bank courses only. Bangla stays
// Bangla-medium, as in the real paper.
// Written-format honesty: BUET's departmental part is written and
// problem-solving based. The technical MCQ modules are fundamentals
// revision only — their titles say so, and the course description repeats
// it. Mechanical has no published official syllabus; its module follows
// a guide-inferred syllabus and its title says that too.
export const PETRO_LECTURES: LectureDef[] = [
  { n: 1, titleBn: "বাংলা — সমার্থক শব্দ", titleEn: "Bangla — Synonyms", topicIds: [81], section: { bn: "সাধারণ ট্র্যাক (প্রশাসন / IBA)", en: "General Track (Administration / IBA)" } },
  { n: 2, titleBn: "বাংলা — সন্ধি", titleEn: "Bangla — Sandhi", topicIds: [4] },
  { n: 3, titleBn: "বাংলা — সমাস ও প্রয়োগ", titleEn: "Bangla — Samas and Usage", topicIds: [5] },
  { n: 4, titleBn: "বাংলা — বানান শুদ্ধি", titleEn: "Bangla — Spelling Correction", topicIds: [78] },
  { n: 5, titleBn: "বাংলা — পরিভাষা ও দ্বিরুক্ত শব্দ", titleEn: "Bangla — Terminology and Reduplicated Words", topicIds: [75] },
  { n: 6, titleBn: "বাংলা — প্রকৃতি ও প্রত্যয়", titleEn: "Bangla — Roots and Affixes", topicIds: [6] },
  { n: 7, titleBn: "বাংলা — পদ প্রকরণ", titleEn: "Bangla — Parts of Speech", topicIds: [7] },
  { n: 8, titleBn: "বাংলা — শব্দের শ্রেণিবিভাগ", titleEn: "Bangla — Classification of Words", topicIds: [8] },
  { n: 9, titleBn: "বাংলা — ধ্বনি ও বর্ণ", titleEn: "Bangla — Sounds and Letters", topicIds: [3] },
  { n: 10, titleBn: "বাংলা — বাক্য শুদ্ধি ও প্রয়োগ-অপপ্রয়োগ", titleEn: "Bangla — Sentence Correction and Usage", topicIds: [80, 77] },
  { n: 11, titleBn: "বাংলা — উপসর্গ", titleEn: "Bangla — Prefixes", topicIds: [139] },
  { n: 12, titleBn: "English — Grammar (IBA-ধাঁচের অনুশীলন)", titleEn: "English — Grammar (IBA-style practice)", topicIds: [15] },
  { n: 13, titleBn: "English — IBA Vocabulary & Usage", titleEn: "English — IBA Vocabulary & Usage", topicIds: [190] },
  { n: 14, titleBn: "Math — Percentage", titleEn: "Math — Percentage", topicIds: [9] },
  { n: 15, titleBn: "Math — Time & Work", titleEn: "Math — Time & Work", topicIds: [10] },
  { n: 16, titleBn: "Math — Profit & Loss", titleEn: "Math — Profit & Loss", topicIds: [11] },
  { n: 17, titleBn: "Math — Average", titleEn: "Math — Average", topicIds: [175] },
  { n: 18, titleBn: "Math — Ratio, Proportion & Partnership", titleEn: "Math — Ratio, Proportion & Partnership", topicIds: [176] },
  { n: 19, titleBn: "Math — Simple & Compound Interest", titleEn: "Math — Simple & Compound Interest", topicIds: [177] },
  { n: 20, titleBn: "Math — Algebra, Equations & Inequalities", titleEn: "Math — Algebra, Equations & Inequalities", topicIds: [178] },
  { n: 21, titleBn: "Math — Speed, Distance, Trains & Boats", titleEn: "Math — Speed, Distance, Trains & Boats", topicIds: [179] },
  { n: 22, titleBn: "GK — বাংলাদেশ বিষয়াবলি (IBA)", titleEn: "GK — Bangladesh Affairs (IBA)", topicIds: [185] },
  { n: 23, titleBn: "GK — অর্থনীতি ও বাজেট (IBA)", titleEn: "GK — Economy & Budget (IBA)", topicIds: [191] },
  { n: 24, titleBn: "GK — সংবিধান (IBA)", titleEn: "GK — Constitution (IBA)", topicIds: [192] },
  { n: 25, titleBn: "GK — নদ-নদী, জলবায়ু ও পরিবেশ (IBA)", titleEn: "GK — Rivers, Climate & Environment (IBA)", topicIds: [193] },
  { n: 26, titleBn: "GK — আন্তর্জাতিক বিষয়াবলি (IBA)", titleEn: "GK — International Affairs (IBA)", topicIds: [186] },
  { n: 27, titleBn: "GK — বিশ্ব ভূগোল (IBA)", titleEn: "GK — World Geography (IBA)", topicIds: [194] },
  { n: 28, titleBn: "GK — জ্বালানি ও পেট্রোবাংলা GK (English)", titleEn: "GK — Energy & Petrobangla GK (English)", topicIds: [187] },
  { n: 29, titleBn: "বিজ্ঞান — সাধারণ বিজ্ঞান (IBA)", titleEn: "Science — General Science (IBA)", topicIds: [188] },
  { n: 30, titleBn: "ICT — কম্পিউটার ও তথ্য প্রযুক্তি (IBA)", titleEn: "ICT — Computer & ICT (IBA)", topicIds: [189] },
  { n: 31, titleBn: "ICT — কম্পিউটার হার্ডওয়্যার ও আর্কিটেকচার", titleEn: "ICT — Computer Hardware and Architecture", topicIds: [51] },
  { n: 32, titleBn: "ICT — অপারেটিং সিস্টেম ও সফটওয়্যার", titleEn: "ICT — Operating Systems and Software", topicIds: [53] },
  { n: 33, titleBn: "ICT — কম্পিউটার নেটওয়ার্ক ও প্রটোকল", titleEn: "ICT — Computer Networks and Protocols", topicIds: [54] },
  { n: 34, titleBn: "ICT — কম্পিউটার মেমোরি ও স্টোরেজ", titleEn: "ICT — Computer Memory and Storage", topicIds: [55] },
  { n: 35, titleBn: "ICT — ডেটাবেজ ও এসকিউএল (DBMS)", titleEn: "ICT — Databases and SQL (DBMS)", topicIds: [154] },
  { n: 36, titleBn: "ICT — সংখ্যা পদ্ধতি ও ডিজিটাল লজিক", titleEn: "ICT — Number Systems and Digital Logic", topicIds: [57] },
  { n: 37, titleBn: "ফাইন্যান্স — Financial Accounting", titleEn: "Finance — Financial Accounting", topicIds: [180], section: { bn: "ফাইন্যান্স ট্র্যাক (IBA)", en: "Finance Track (IBA)" } },
  { n: 38, titleBn: "ফাইন্যান্স — Finance & Investment", titleEn: "Finance — Finance & Investment", topicIds: [181] },
  { n: 39, titleBn: "ফাইন্যান্স — Management & HRM", titleEn: "Finance — Management & HRM", topicIds: [182] },
  { n: 40, titleBn: "ফাইন্যান্স — Marketing", titleEn: "Finance — Marketing", topicIds: [183] },
  { n: 41, titleBn: "ফাইন্যান্স — Economics", titleEn: "Finance — Economics", topicIds: [184] },
  { n: 42, titleBn: "ICT — ইনপুট ও আউটপুট ডিভাইস", titleEn: "ICT — Input and Output Devices", topicIds: [56], section: { bn: "কারিগরি ট্র্যাক (BUET)", en: "Technical Track (BUET)" } },
  { n: 43, titleBn: "কারিগরি — Electrical Circuits & Machines (মৌলিক পুনরালোচনা)", titleEn: "Technical — Electrical Circuits & Machines (Fundamentals Revision)", topicIds: [195] },
  { n: 44, titleBn: "কারিগরি — Power System Basics (মৌলিক পুনরালোচনা)", titleEn: "Technical — Power System Basics (Fundamentals Revision)", topicIds: [196] },
  { n: 45, titleBn: "কারিগরি — Mechanical Engineering Basics (মৌলিক পুনরালোচনা · গাইড-ভিত্তিক সিলেবাস)", titleEn: "Technical — Mechanical Engineering Basics (Fundamentals Revision · Guide-inferred Syllabus)", topicIds: [197] },
  { n: 46, titleBn: "SAE — Civil Engineering Basics (ডিপ্লোমা স্তর)", titleEn: "SAE — Civil Engineering Basics (Diploma Level)", topicIds: [198], section: { bn: "উপ-সহকারী প্রকৌশলী (SAE) ট্র্যাক", en: "Sub-Assistant Engineer (SAE) Track" } },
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
  {
    slug: "petrobangla-complete-2026",
    category: "petrobangla",
    cover: "/images/study-hero.webp",
    titleBn: "পেট্রোবাংলা কমপ্লিট কোর্স (২০২৬ সার্কুলার)",
    titleEn: "Petrobangla Complete Course (2026 Circular)",
    tagBn: "পেট্রোবাংলা · ২০২৬ সম্মিলিত সার্কুলার",
    tagEn: "Petrobangla · 2026 Combined Circular",
    descBn: "২০২৬ সালের সম্মিলিত সার্কুলারের (৭৫৩ পদ) পরীক্ষার জন্য সাজানো কোর্স — প্রশাসনের সাধারণ ট্র্যাক, ফাইন্যান্স ট্র্যাক, কারিগরি মৌলিক পুনরালোচনা আর SAE (Civil) সেট, অনুশীলনের নিজস্ব জ্বালানি ও পেট্রোবাংলা GK টপিকসহ। একটি জরুরি নোট: BUET-এর বিভাগীয় অংশ লিখিত ও সমস্যা-সমাধানভিত্তিক — এই কোর্সের কারিগরি MCQ সেটগুলো সেই বিষয়গুলোর মৌলিক ধারণার পুনরালোচনা মাত্র, বিভাগীয় লিখিত পরীক্ষার হুবহু অনুকরণ নয়।",
    descEn: "A course organised for the 2026 combined circular (753 posts) — the Administration general track, a Finance track, technical fundamentals revision and SAE (Civil) sets, including Anushilon's own Energy and Petrobangla GK topic. One important note: BUET's departmental part is written and problem-solving based — this course's technical MCQ sets are a revision of those subjects' fundamentals only, not replicas of the departmental written exam.",
    learnBn: [
      "IBA-ধাঁচের সাধারণ অংশ — বাংলা, English, গণিত, GK, বিজ্ঞান ও ICT বিষয়ভিত্তিক সেটে",
      "ফাইন্যান্স ট্র্যাক — Financial Accounting, Finance & Investment, Management & HRM, Marketing ও Economics",
      "জ্বালানি ও পেট্রোবাংলা GK — এই পরীক্ষার নিজস্ব বিষয়ে আলাদা টপিক",
      "কারিগরি — CSE/IT স্টার্টার, EEE ও Mechanical-এর মৌলিক পুনরালোচনা, আর SAE (Civil) ডিপ্লোমা স্তরের সেট",
      "প্রতিটি সেটে অগ্রগতি মাপা আর ভুলের খাতায় দুর্বলতা শোধরানো",
    ],
    learnEn: [
      "The IBA-style general part — Bangla, English, Math, GK, Science and ICT in subject sets",
      "Finance track — Financial Accounting, Finance & Investment, Management & HRM, Marketing and Economics",
      "Energy and Petrobangla GK — a dedicated topic for this exam's signature subject",
      "Technical — a CSE/IT starter, EEE and Mechanical fundamentals revision, and diploma-level SAE (Civil) sets",
      "Progress measured on every set, with weaknesses repaired in the Mistake Notebook",
    ],
    lectures: PETRO_LECTURES,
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
