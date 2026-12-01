import type { QuestionSet } from "../lib/quiz/content";

// Adapted from GSM8K test records 1, 5, 14, 19, 38 (one-based). See /licenses/gsm8k.txt.
export const questions = [
  {
    prompt: { bn: "১৬টি ডিমের মধ্যে ৩টি নাশতায় ও ৪টি পিঠায় লাগে। বাকি ডিম প্রতিটি ১২ টাকায় বিক্রি করলে কত টাকা পাওয়া যাবে?", en: "Of 16 eggs, three go into breakfast and four into cakes. What is the revenue in taka if the remaining eggs sell for 12 taka each?" },
    options: [96, 108, 144, 156], unit: "taka", correct: 1,
    explanation: { bn: "বিক্রির জন্য থাকে ১৬ − ৩ − ৪ = ৯টি। আয় ৯ × ১২ = ১০৮ টাকা।", en: "Nine eggs remain for sale. At 12 taka each they bring in 108 taka." },
  },
  {
    prompt: { bn: "২০টি মুরগির প্রতিটির দিনে ৩ কাপ খাবার লাগে। সকালে ১৫ ও দুপুরে ২৫ কাপ দেওয়া হয়েছে। রাতে আর কত কাপ দিতে হবে?", en: "Twenty hens each need three cups of feed daily. They receive 15 cups in the morning and 25 at noon. How many cups remain for the evening?" },
    options: [15, 25, 40, 20], unit: "number", correct: 3,
    explanation: { bn: "দিনের চাহিদা ৬০ কাপ। বাকি ৬০ − ১৫ − ২৫ = ২০ কাপ।", en: "Daily demand is 60 cups. Subtract the 40 cups already supplied to get 20." },
  },
  {
    prompt: { bn: "এক বিক্রেতা প্রথমে মজুতের এক-তৃতীয়াংশ, পরে আরও ২টি এবং শেষে অবশিষ্টের অর্ধেক বিক্রি করলেন। হাতে ৫টি থাকলে শুরুতে কয়টি ছিল?", en: "A seller sells one-third of her stock, then two more items, then half the remainder. Five are left. How many did she start with?" },
    options: [18, 12, 15, 24], unit: "number", correct: 0,
    explanation: { bn: "শেষ বিক্রির আগে ছিল ১০টি। তার আগে ছিল ১২টি, যা মূল মজুতের দুই-তৃতীয়াংশ। মূল মজুত ১৮টি।", en: "Work backwards from five to ten, then twelve. Twelve was two-thirds of the original stock, so the stock was 18." },
  },
  {
    prompt: { bn: "প্রতিদিন ৩টি ডিম ব্যবহার করলে চার সপ্তাহে কত ডজন ডিম লাগবে?", en: "A kitchen uses three eggs every day. How many dozen eggs will it use in four weeks?" },
    options: [12, 21, 7, 84], unit: "number", correct: 2,
    explanation: { bn: "২৮ দিনে লাগে ৮৪টি ডিম। ডজন হিসেবে ৮৪ ÷ ১২ = ৭।", en: "Four weeks contain 28 days. The kitchen uses 84 eggs, or seven dozen." },
  },
  {
    prompt: { bn: "১৩টি বইয়ের কিছু প্রতিটি ১৫ টাকায় বিক্রি করে সেই টাকায় প্রতিটি ২০ টাকা দরে ৮টি খাতা কেনা হলো। ৫ টাকা অবশিষ্ট থাকলে অবিক্রীত বই কয়টি?", en: "Some of 13 books sell for 15 taka each. The proceeds pay for eight notebooks at 20 taka each with 5 taka left over. How many books remain unsold?" },
    options: [1, 5, 11, 2], unit: "number", correct: 3,
    explanation: { bn: "বিক্রির আয় ১৬৫ টাকা, অর্থাৎ ১১টি বই বিক্রি হয়েছে। অবশিষ্ট ১৩ − ১১ = ২টি।", en: "Sales brought in 165 taka, enough for 11 books at 15 each. Two books remain." },
  },
] as const satisfies QuestionSet;
