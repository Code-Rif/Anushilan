import type { QuestionSet } from "../lib/quiz/content";

// Adapted from GSM8K test records 4, 9, 20, 29, 39 (one-based). See /licenses/gsm8k.txt.
export const questions = [
  {
    prompt: { bn: "সপ্তাহে তিন দিন প্রতিদিন ৬০ মিটারের তিনটি দৌড় দিলে সপ্তাহে মোট কত মিটার দৌড়ানো হয়?", en: "A runner does three 60-metre sprints on each of three training days. How many metres does she run per week?" },
    options: [540, 180, 360, 720], unit: "number", correct: 0,
    explanation: { bn: "সপ্তাহে ৩ × ৩ = ৯টি দৌড়। দূরত্ব ৯ × ৬০ = ৫৪০ মিটার।", en: "Nine sprints at 60 metres each cover 540 metres." },
  },
  {
    prompt: { bn: "একটি বাস বাড়ি থেকে ১৮০ কিমি দূরে। ফেরার পথে আধা ঘণ্টা ৩০ কিমি/ঘণ্টা ও দেড় ঘণ্টা ৮০ কিমি/ঘণ্টা বেগে চলে। বাড়ি আর কত কিমি দূরে?", en: "A bus is 180 km from home. On the return trip it travels half an hour at 30 km/h and 1.5 hours at 80 km/h. How many kilometres remain?" },
    options: [55, 75, 135, 45], unit: "number", correct: 3,
    explanation: { bn: "ফেরার দূরত্ব ১৫ + ১২০ = ১৩৫ কিমি। বাকি ১৮০ − ১৩৫ = ৪৫ কিমি।", en: "The two legs cover 15 and 120 km. Subtracting 135 from 180 leaves 45 km." },
  },
  {
    prompt: { bn: "১২ কিমি পথে ঘণ্টায় গড়ে ৪ কিমি চলতে হবে। প্রথম দুই ঘণ্টায় যথাক্রমে ৪ ও ২ কিমি গেলে বাকি পথে ঘণ্টায় কত কিমি চলতে হবে?", en: "A walker wants to average 4 km/h over 12 km. She covers 4 km in hour one and 2 km in hour two. What speed in km/h does she need for the rest?" },
    options: [3, 4, 6, 5], unit: "number", correct: 2,
    explanation: { bn: "মোট সময় ১২ ÷ ৪ = ৩ ঘণ্টা। বাকি ৬ কিমি যেতে হাতে আছে ১ ঘণ্টা। তাই প্রয়োজনীয় বেগ ৬ কিমি/ঘণ্টা।", en: "The target time is three hours. Six kilometres remain with one hour available, requiring 6 km/h." },
  },
  {
    prompt: { bn: "৬০ কিমি সাইকেলপথে প্রথম বিরতি শুরুর ২০ কিমি পরে, দ্বিতীয়টি শেষের ১৫ কিমি আগে। দুই বিরতির মধ্যে কত কিমি?", en: "On a 60-km ride the first stop is 20 km from the start and the second is 15 km from the finish. How many kilometres separate them?" },
    options: [25, 15, 35, 45], unit: "number", correct: 0,
    explanation: { bn: "দ্বিতীয় বিরতি শুরুর ৪৫ কিমি পরে। ব্যবধান ৪৫ − ২০ = ২৫ কিমি।", en: "The second stop is at kilometre 45. The gap is 45 − 20 = 25 km." },
  },
  {
    prompt: { bn: "এক দৌড়বিদ তিন দিনে যথাক্রমে ৩, ১.৫ ও ১.৫ ঘণ্টায় মোট ৬০ কিমি দৌড়ান। তাঁর গড় বেগ ঘণ্টায় কত কিমি?", en: "A runner covers 60 km in three sessions lasting 3, 1.5 and 1.5 hours. What is her average speed in km/h?" },
    options: [8, 10, 15, 20], unit: "number", correct: 1,
    explanation: { bn: "মোট সময় ৬ ঘণ্টা। গড় বেগ ৬০ ÷ ৬ = ১০ কিমি/ঘণ্টা।", en: "Total running time is six hours. Average speed is 60 ÷ 6 = 10 km/h." },
  },
] as const satisfies QuestionSet;
