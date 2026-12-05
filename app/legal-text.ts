// Copy for the legal pages (/privacy, /terms), bn + en, following the
// courses-text.ts pattern. The content describes what this platform
// actually does today — keep it truthful when practices change.
export const legalText = {
  bn: {
    privacy: {
      title: "গোপনীয়তা নীতি",
      updated: "সর্বশেষ হালনাগাদ: ডিসেম্বর ২০২৫",
      intro:
        "অনুশীলন একটি ফ্রি শিক্ষামূলক অনুশীলন প্ল্যাটফর্ম। এই পেজে সহজ ভাষায় বলা হয়েছে — আমরা তোমার কাছ থেকে কী তথ্য নিই, কেন নিই, আর সেই তথ্য নিয়ে তুমি কী করতে পারো।",
      sections: [
        {
          heading: "আমরা যা সংগ্রহ করি",
          paragraphs: [
            "অ্যাকাউন্ট খুললে তোমার ইমেইল ঠিকানা সংরক্ষিত হয়, আর ডিসপ্লে নাম দিলে সেটিও।",
            "তোমার পাসওয়ার্ড আমরা কখনোই সরাসরি দেখি বা সংরক্ষণ করি না। লগইন সেবাটি Supabase Auth পরিচালনা করে — পাসওয়ার্ড তাদের সিস্টেমে হ্যাশ করা আকারে থাকে, খোলা পাঠ্য (plain text) হিসেবে নয়।",
            "কুইজ দিলে তোমার উত্তর ও নম্বর, ভুলের খাতা, পাঠের অগ্রগতি আর কোর্সে ভর্তির তথ্য তোমার অ্যাকাউন্টে সংরক্ষিত হয় — যাতে ড্যাশবোর্ডে তোমার অগ্রগতি দেখাতে পারি।",
          ],
        },
        {
          heading: "কেন সংগ্রহ করি",
          paragraphs: [
            "শুধু অনুশীলন সেবাটি চালানোর জন্য — অ্যাকাউন্টে লগইন করা, তোমার অগ্রগতি সংরক্ষণ আর ফলাফল দেখানো। অন্য কোনো কাজে তোমার তথ্য ব্যবহার করা হয় না।",
          ],
        },
        {
          heading: "কুকি ও লোকাল স্টোরেজ",
          paragraphs: [
            "লগইন অবস্থা ধরে রাখতে আমাদের লগইন সেবা (Supabase Auth) তোমার ব্রাউজারে সেশন কুকি রাখে।",
            "তুমি বাংলা নাকি English ভাষায় সাইটটি দেখতে চাও — এই পছন্দটি তোমার নিজের ব্রাউজারের লোকাল স্টোরেজে থাকে।",
            "আমরা কোনো বিজ্ঞাপন কুকি ব্যবহার করি না, তোমার তথ্য কারো কাছে বিক্রি করি না, আর বিজ্ঞাপনের জন্য তোমাকে ট্র্যাকও করি না।",
          ],
        },
        {
          heading: "তৃতীয় পক্ষের সেবা",
          paragraphs: [
            "সাইটটি হোস্ট করা হয়েছে Vercel-এ, আর ডাটাবেস ও লগইন সেবা Supabase-এ — সাইট চালানোর প্রয়োজনে শুধু এই কারিগরি সেবাগুলোই তথ্য প্রসেস করে। হোস্টিংয়ের প্রয়োজনীয় কারিগরি ব্যবস্থার বাইরে আমরা কোনো তৃতীয় পক্ষের ট্র্যাকার বসাইনি।",
            "ভিডিও পাঠগুলো YouTube থেকে এমবেড করা। কোনো ভিডিও চালালে YouTube-এর নিজস্ব কুকি ও গোপনীয়তা নীতি প্রযোজ্য হতে পারে।",
          ],
        },
        {
          heading: "তোমার অধিকার",
          paragraphs: [
            "তোমার সংরক্ষিত তথ্যের বেশিরভাগই তোমার ড্যাশবোর্ডে দেখা যায়। কোনো তথ্য ভুল থাকলে আমাদের জানালে ঠিক করে দেব।",
            "চাইলে তোমার অ্যাকাউন্ট ও সংশ্লিষ্ট সব তথ্য মুছে ফেলতে পারো — নিচের ঠিকানায় ইমেইল করে অনুরোধ করলেই আমরা অ্যাকাউন্টসহ সব তথ্য মুছে দেব।",
          ],
        },
        {
          heading: "যোগাযোগ",
          paragraphs: [
            "গোপনীয়তা নিয়ে কোনো প্রশ্ন বা তথ্য মোছার অনুরোধের জন্য ইমেইল করো: rifadulhasan122@gmail.com",
          ],
        },
      ],
    },
    terms: {
      title: "ব্যবহারের শর্তাবলি",
      updated: "সর্বশেষ হালনাগাদ: ডিসেম্বর ২০২৫",
      intro:
        "অনুশীলন ব্যবহার করলেই তুমি নিচের শর্তগুলো মেনে নিচ্ছ। শর্তগুলো সহজ ভাষায় লেখা হয়েছে — মন দিয়ে পড়ে নাও।",
      sections: [
        {
          heading: "সেবাটি",
          paragraphs: [
            "অনুশীলন সরকারি চাকরির (BCS, ব্যাংক ও অন্যান্য) পরীক্ষার প্রস্তুতির জন্য একটি সম্পূর্ণ ফ্রি শিক্ষামূলক প্ল্যাটফর্ম। পাঠ, ভিডিও আর কুইজ অনুশীলনের জন্যই এই সেবা।",
          ],
        },
        {
          heading: "তোমার অ্যাকাউন্ট",
          paragraphs: [
            "অ্যাকাউন্টটি শুধু তোমার নিজের ব্যবহারের জন্য — পাসওয়ার্ড কারো সঙ্গে শেয়ার করো না। তোমার অ্যাকাউন্ট থেকে করা সব কাজের দায়িত্ব তোমারই।",
            "নিবন্ধন নিশ্চিতকরণের জন্য নিজের সক্রিয় একটি ইমেইল ঠিকানা ব্যবহার করো — নিশ্চিতকরণ লিংক ওই ঠিকানাতেই যাবে।",
          ],
        },
        {
          heading: "প্রশ্ন ও কনটেন্ট",
          paragraphs: [
            "এখানকার প্রশ্নগুলো সরকারি পরীক্ষার প্রকাশিত (পাবলিক) প্রশ্নপত্র থেকে নেওয়া; ব্যাখ্যাগুলো আমাদের নিজেদের লেখা।",
            "প্রতিটি প্রশ্ন যাচাই করা সত্ত্বেও কোনো প্রশ্ন বা উত্তরে ভুল থেকে যেতে পারে — ভুল ধরা পড়লে আমরা তা ঠিক করি বা সরিয়ে দিই। অনুশীলনের কনটেন্ট কোনো সরকারি সংস্থার আনুষ্ঠানিক উপকরণ নয়, এটি শুধু তোমার নিজের পড়াশোনার জন্য।",
          ],
        },
        {
          heading: "সেবা যেমন আছে তেমন",
          paragraphs: [
            "সেবাটি “যেমন আছে তেমন” ভিত্তিতে দেওয়া হয়। আমরা চেষ্টা করি সেবা সবসময় চালু ও সঠিক রাখতে, তবে নিরবচ্ছিন্ন সেবা বা পরীক্ষায় সাফল্যের কোনো গ্যারান্টি আমরা দিই না।",
          ],
        },
        {
          heading: "শর্তের পরিবর্তন",
          paragraphs: [
            "প্রয়োজনে আমরা এই শর্ত বদলাতে পারি। বদল হলে এই পেজেই হালনাগাদ সংস্করণ থাকবে; সেবা ব্যবহার চালিয়ে গেলে নতুন শর্ত মেনে নেওয়া হয়েছে বলে ধরা হবে।",
          ],
        },
        {
          heading: "যোগাযোগ",
          paragraphs: [
            "শর্তাবলি নিয়ে কোনো প্রশ্ন থাকলে ইমেইল করো: rifadulhasan122@gmail.com",
          ],
        },
      ],
    },
  },
  en: {
    privacy: {
      title: "Privacy Policy",
      updated: "Last updated: December 2025",
      intro:
        "Anushilan is a free educational practice platform. This page explains in plain language what information we collect from you, why we collect it, and what you can do about it.",
      sections: [
        {
          heading: "What we collect",
          paragraphs: [
            "When you open an account, we store your email address, and your display name if you provide one.",
            "We never see or store your password directly. Sign-in is handled by Supabase Auth — your password is kept in their system in hashed form, never as plain text.",
            "When you take quizzes, we store your answers and scores, your Mistake Notebook, lesson progress and course enrolments on your account — so your dashboard can show your progress.",
          ],
        },
        {
          heading: "Why we collect it",
          paragraphs: [
            "Only to run the practice service — signing you in, saving your progress and showing your results. Your information is not used for anything else.",
          ],
        },
        {
          heading: "Cookies and local storage",
          paragraphs: [
            "Our sign-in service (Supabase Auth) keeps a session cookie in your browser so you stay logged in.",
            "Whether you view the site in Bangla or English — that preference is stored in your own browser's local storage.",
            "We use no advertising cookies, we never sell your information to anyone, and we do not track you for advertising.",
          ],
        },
        {
          heading: "Third-party services",
          paragraphs: [
            "The site is hosted on Vercel, and the database and sign-in service run on Supabase — only these technical services process data, as needed to run the site. Beyond the essentials the hosting itself requires, we have added no third-party trackers.",
            "Video lessons are embedded from YouTube. If you play a video, YouTube's own cookies and privacy policy may apply.",
          ],
        },
        {
          heading: "Your rights",
          paragraphs: [
            "Most of the information we store about you is visible on your own dashboard. If anything is wrong, tell us and we will correct it.",
            "You may ask us to delete your account and all associated data at any time — email us at the address below and we will delete the account and everything attached to it.",
          ],
        },
        {
          heading: "Contact",
          paragraphs: [
            "For any privacy question, or to request deletion of your data, email: rifadulhasan122@gmail.com",
          ],
        },
      ],
    },
    terms: {
      title: "Terms of Use",
      updated: "Last updated: December 2025",
      intro:
        "By using Anushilan you agree to the terms below. They are written in plain language — please read them.",
      sections: [
        {
          heading: "The service",
          paragraphs: [
            "Anushilan is a completely free educational platform for preparing for Bangladeshi government job exams (BCS, bank and others). The service exists for lessons, videos and quiz practice.",
          ],
        },
        {
          heading: "Your account",
          paragraphs: [
            "Your account is for your personal use only — do not share your password with anyone. You are responsible for everything done through your account.",
            "Register with an active email address that you control — the confirmation link is sent to that address.",
          ],
        },
        {
          heading: "Questions and content",
          paragraphs: [
            "The questions here come from published (public) government exam papers; the explanations are written by us.",
            "Every question is reviewed, but a question or answer may still contain an error — when an error is found we correct it or remove it. Anushilan's content is not official material from any government body, and it is for your personal study only.",
          ],
        },
        {
          heading: "Service provided as-is",
          paragraphs: [
            "The service is provided “as is”. We try to keep it available and accurate at all times, but we do not guarantee uninterrupted service or success in any exam.",
          ],
        },
        {
          heading: "Changes to these terms",
          paragraphs: [
            "We may update these terms when needed. The updated version will live on this page; continuing to use the service means you accept the new terms.",
          ],
        },
        {
          heading: "Contact",
          paragraphs: [
            "For any question about these terms, email: rifadulhasan122@gmail.com",
          ],
        },
      ],
    },
  },
} as const;

export type LegalCopy = (typeof legalText)["bn"];
