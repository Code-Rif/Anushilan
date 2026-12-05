// Copy for the previous-year papers archive (index + detail, bn + en).
export const papersText = {
  bn: {
    archiveTitle: "প্রশ্ন আর্কাইভ",
    archiveIntro:
      "বিগত বছরের আসল পরীক্ষার প্রশ্নপত্র — পুরো পেপার এক বসায় অনুশীলন করো। টপিক কুইজের মতো ২৫টি করে ভাগ করা নয়; আসল পরীক্ষার মতোই পুরো পেপার একসাথে।",
    groupBcs: "BCS প্রিলিমিনারি",
    groupBank: "ব্যাংক নিয়োগ",
    groupGovt: "সরকারি নিয়োগ",
    questionsWord: "টি প্রশ্ন",
    minutesWord: "মিনিট",
    ofTotalPrefix: "মোট ",
    approvedSuffix: "টি অনুমোদিত",
    readyBadge: "প্রস্তুত",
    partialBadge: "আংশিক অনুমোদিত",
    pendingBadge: "অনুমোদনের অপেক্ষায়",
    viewPaper: "পেপার দেখো",
    startPaper: "পুরো পেপার শুরু করো",
    backToArchive: "← সব পেপার",
    emptyTitle: "আর্কাইভ এখনো খালি",
    emptyText:
      "প্রথম পেপারের প্রশ্ন যাচাই চলছে। অনুমোদন হলেই এখানে পেপার দেখা যাবে — ততক্ষণ টপিক কুইজ দিয়ে অনুশীলন চালিয়ে যাও।",
    noApprovedYet:
      "এই পেপারের কোনো প্রশ্ন এখনো অনুমোদিত হয়নি। প্রশ্নগুলো যাচাই শেষে একে একে যুক্ত হচ্ছে — অনুমোদিত হলেই পুরো পেপারটি এখানে খুলবে।",
    partialNote:
      "এই পেপারের সব প্রশ্ন এখনো যাচাই শেষ হয়নি। আপাতত অনুমোদিত প্রশ্নগুলো দিয়েই পুরো সিটিংটি দিতে পারবে; বাকিগুলো অনুমোদিত হলে স্বয়ংক্রিয়ভাবে যুক্ত হবে।",
    howTitle: "কীভাবে কাজ করে",
    howItems: [
      "আসল পরীক্ষার ক্রমেই সব প্রশ্ন — বিষয় মিলিয়ে সাজানো",
      "এক বসায় পুরো পেপার; শেষে ব্যাখ্যাসহ পূর্ণ পর্যালোচনা",
      "ভুল প্রশ্নগুলো ভুলের খাতায় জমা হয়, পরে আবার অনুশীলনের জন্য",
      "লগইন করলে ফলাফল ও অগ্রগতি তোমার অ্যাকাউন্টে সংরক্ষিত থাকে",
    ],
    durationLabel: "আসন সময়",
    totalLabel: "মোট প্রশ্ন",
    approvedLabel: "অনুমোদিত প্রশ্ন",
    attemptedLabel: "তুমি উত্তর দিয়েছ",
    progressLabel: "এই পেপারে তোমার অগ্রগতি",
    practiceCardTitle: "প্রশ্ন আর্কাইভ",
    practiceCardDesc: "বিগত বছরের আসল BCS ও ব্যাংক পরীক্ষার পুরো প্রশ্নপত্র — এক বসায় অনুশীলন।",
    practiceCardLink: "আর্কাইভ দেখো",
  },
  en: {
    archiveTitle: "Question Archive",
    archiveIntro:
      "Real previous-year exam papers — sit a whole paper in one go. Unlike topic quizzes, papers are not split into sets of 25; you practise the full paper just like the real exam.",
    groupBcs: "BCS Preliminary",
    groupBank: "Bank Recruitment",
    groupGovt: "Government Recruitment",
    questionsWord: " questions",
    minutesWord: " minutes",
    ofTotalPrefix: "of ",
    approvedSuffix: " approved",
    readyBadge: "Ready",
    partialBadge: "Partly approved",
    pendingBadge: "Awaiting approval",
    viewPaper: "View paper",
    startPaper: "Start the full paper",
    backToArchive: "← All papers",
    emptyTitle: "The archive is still empty",
    emptyText:
      "The first paper's questions are being reviewed. Papers will appear here as soon as they are approved — meanwhile, keep practising with the topic quizzes.",
    noApprovedYet:
      "None of this paper's questions are approved yet. They are being reviewed and added one by one — the full paper opens here as soon as they are approved.",
    partialNote:
      "Not all of this paper's questions are reviewed yet. For now you can sit the sitting with the approved questions; the rest join automatically once approved.",
    howTitle: "How it works",
    howItems: [
      "Every question in the real exam's own order, across all subjects",
      "The whole paper in one sitting, with a full explained review at the end",
      "Wrong answers collect in your Mistake Notebook for another round",
      "Log in and your result and progress are saved to your account",
    ],
    durationLabel: "Sitting time",
    totalLabel: "Total questions",
    approvedLabel: "Approved questions",
    attemptedLabel: "You have answered",
    progressLabel: "Your progress on this paper",
    practiceCardTitle: "Question Archive",
    practiceCardDesc: "Full previous-year BCS and Bank exam papers — practise a whole paper in one sitting.",
    practiceCardLink: "Browse the archive",
  },
} as const;

export type PapersCopy = (typeof papersText)["bn"];
