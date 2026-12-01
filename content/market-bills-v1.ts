import type { QuestionSet } from "../lib/quiz/content";

// Adapted from GSM8K test records 6, 12, 26, 27, 37 (one-based). See /licenses/gsm8k.txt.
export const questions = [
  {
    prompt: { bn: "এক জোড়া গ্লাসের প্রথমটির দাম ৫০ টাকা, দ্বিতীয়টির দাম প্রথমটির ৬০%। এমন ৮ জোড়ার দাম কত টাকা?", en: "A pair of glasses costs 50 taka for the first glass and 60% of that for the second. What do eight pairs cost in taka?" },
    options: [400, 640, 720, 800], unit: "taka", correct: 1,
    explanation: { bn: "প্রতি জোড়া ৫০ + ৩০ = ৮০ টাকা। আট জোড়ার দাম ৮ × ৮০ = ৬৪০ টাকা।", en: "Each pair costs 50 + 30 = 80 taka. Eight pairs cost 640 taka." },
  },
  {
    prompt: { bn: "তিন ধরনের খাতা প্রতি ডজন ৬৮, ৮০ ও ৫৫ টাকা। যথাক্রমে ৩, ২ ও ৬ ডজন কিনলে কত টাকা লাগবে?", en: "Three kinds of notebook cost 68, 80 and 55 taka per dozen. What is the bill in taka for 3, 2 and 6 dozen respectively?" },
    options: [490, 610, 749, 694], unit: "taka", correct: 3,
    explanation: { bn: "তিনটির খরচ যথাক্রমে ২০৪, ১৬০ ও ৩৩০ টাকা। যোগফল ৬৯৪ টাকা।", en: "The three subtotals are 204, 160 and 330 taka. Their sum is 694 taka." },
  },
  {
    prompt: { bn: "৫০০ টাকার বিলে খাবার ১২০ টাকা, ৫ প্যাকেট দুধ প্রতিটি ৩০ টাকা ও ৪টি ফল প্রতিটি ১৫ টাকা। বাকি টাকায় প্রতিটি ৮৫ টাকা দরে কতটি বাক্স কেনা হয়েছে?", en: "A 500-taka bill includes a 120-taka meal, five milk packs at 30 each, and four fruits at 15 each. How many 85-taka boxes account for the balance?" },
    options: [2, 3, 4, 5], unit: "number", correct: 0,
    explanation: { bn: "বাকি ৫০০ − ১২০ − ১৫০ − ৬০ = ১৭০ টাকা। বাক্সের সংখ্যা ১৭০ ÷ ৮৫ = ২।", en: "After subtracting 120, 150 and 60, the balance is 170 taka. Divide by 85 to get two boxes." },
  },
  {
    prompt: { bn: "এক সেট পোশাকের তিন অংশের দাম ১৬৫, ২২৫ ও ৪২০ টাকা। এমন তিন সেটের দাম কত টাকা?", en: "A uniform has three pieces priced at 165, 225 and 420 taka. What do three complete uniforms cost in taka?" },
    options: [810, 1620, 2430, 2310], unit: "taka", correct: 2,
    explanation: { bn: "এক সেট ১৬৫ + ২২৫ + ৪২০ = ৮১০ টাকা। তিন সেট ২,৪৩০ টাকা।", en: "One uniform costs 810 taka. Multiplying by three gives 2,430 taka." },
  },
  {
    prompt: { bn: "প্রতিদিন ২ কাপ দই লাগে। ৪ কাপের দাম ৫০ টাকা হলে ৩০ দিনের খরচ কত টাকা?", en: "A canteen uses two cups of yogurt a day. Four cups cost 50 taka. What is the cost in taka for 30 days?" },
    options: [600, 750, 1500, 3000], unit: "taka", correct: 1,
    explanation: { bn: "৬০ কাপের জন্য ১৫টি চার-কাপের প্যাক লাগে। দাম ১৫ × ৫০ = ৭৫০ টাকা।", en: "Sixty cups require 15 packs of four. The cost is 15 × 50 = 750 taka." },
  },
] as const satisfies QuestionSet;
