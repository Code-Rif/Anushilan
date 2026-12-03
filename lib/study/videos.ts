// The Bangla grammar video lectures carried over from the v1 site's bank
// page, in their original order. `topic` names the matching quiz topic in
// the database when one exists, so a video can link straight to its quiz.
export type LessonVideo = {
  n: number;
  title: string;
  youtubeId: string;
  topic?: string;
};

export const lessonVideos: LessonVideo[] = [
  { n: 1, title: "শব্দের শ্রেণিবিভাগ", youtubeId: "vmCo_dvxrGQ", topic: "শব্দের শ্রেণিবিভাগ" },
  { n: 2, title: "বাংলা ব্যাকরণ (পর্ব 2)", youtubeId: "tdtXCoki62g" },
  { n: 3, title: "ধ্বনি ও বর্ণ", youtubeId: "ub19iT6KvZw", topic: "ধ্বনি ও বর্ণ" },
  { n: 4, title: "সন্ধি", youtubeId: "e9J1Z4TpvLo", topic: "সন্ধি" },
  { n: 5, title: "সমাস ও প্রয়োগ", youtubeId: "AAbIS1CBWQo", topic: "সমাস ও প্রয়োগ" },
  { n: 6, title: "সমাস ও প্রয়োগ 2", youtubeId: "MGxgLl_HqF8", topic: "সমাস ও প্রয়োগ" },
  { n: 7, title: "প্রকৃতি ও প্রত্যয় (Hard)", youtubeId: "hVfrUYQjrCI", topic: "প্রকৃতি ও প্রত্যয়" },
  { n: 8, title: "New Lesson", youtubeId: "32A--eMRj-E" },
  { n: 9, title: "পদ প্রকরণ", youtubeId: "CcuqxIVtx3U", topic: "পদ প্রকরণ" },
];
