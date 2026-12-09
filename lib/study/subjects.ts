// The 12 BCS subject sections (Muktoprep coverage-map taxonomy, Dec 2026).
// Topics stay the unit inside courses, papers and admin; subjects are the
// practice-page grouping. The mapping itself lives in the database
// (topics.subject holds the slug, migration 0004); this module owns the
// display metadata and ordering only, so it is safe to import anywhere.

export type Subject = {
  slug: string;
  bn: string;
  en: string;
};

// Display order follows the BCS preliminary syllabus order.
export const SUBJECTS: Subject[] = [
  { slug: "bangla-grammar", bn: "বাংলা ব্যাকরণ", en: "Bangla Grammar" },
  { slug: "bangla-literature", bn: "বাংলা সাহিত্য", en: "Bangla Literature" },
  { slug: "english-grammar", bn: "English Language & Grammar", en: "English Language & Grammar" },
  { slug: "english-literature", bn: "English Literature", en: "English Literature" },
  { slug: "bangladesh-affairs", bn: "বাংলাদেশ বিষয়াবলি", en: "Bangladesh Affairs" },
  { slug: "international-affairs", bn: "আন্তর্জাতিক বিষয়াবলি", en: "International Affairs" },
  { slug: "geography", bn: "ভূগোল, পরিবেশ ও দুর্যোগ ব্যবস্থাপনা", en: "Geography, Environment & Disaster Management" },
  { slug: "general-science", bn: "সাধারণ বিজ্ঞান", en: "General Science" },
  { slug: "ict", bn: "কম্পিউটার ও তথ্য প্রযুক্তি", en: "Computer & ICT" },
  { slug: "math", bn: "গাণিতিক যুক্তি", en: "Mathematical Reasoning" },
  { slug: "mental-ability", bn: "মানসিক দক্ষতা", en: "Mental Ability" },
  { slug: "ethics", bn: "নৈতিকতা, মূল্যবোধ ও সুশাসন", en: "Ethics, Values & Good Governance" },
];

export const SUBJECT_SLUGS: string[] = SUBJECTS.map((subject) => subject.slug);

// Standing rule (Rif, 2026-12-09): a student-facing practice section must
// hold a minimum of 20 questions. Subject cards below the floor are not
// rendered; all 12 subjects clear it today, the guard stays regardless.
export const SUBJECT_MIN_QUESTIONS = 20;

export function subjectForSlug(slug: string): Subject | null {
  return SUBJECTS.find((subject) => subject.slug === slug) ?? null;
}

export function subjectName(slug: string, language: "bn" | "en"): string {
  const subject = subjectForSlug(slug);
  if (!subject) return slug;
  return language === "bn" ? subject.bn : subject.en;
}
