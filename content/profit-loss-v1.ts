import type { QuestionSet } from "../lib/quiz/content";

export const questions = [
  {
    prompt: { bn: "৫২০ টাকায় কেনা একটি ব্যাগ ৬১০ টাকায় বিক্রি করলে লাভ কত?", en: "A bag bought for 520 taka sells for 610 taka. What is the profit?" },
    options: [80, 90, 100, 110], unit: "taka", correct: 1,
    explanation: { bn: "লাভ = বিক্রয়মূল্য − ক্রয়মূল্য = ৬১০ − ৫২০ = ৯০ টাকা।", en: "Profit is the selling price minus the cost price: 610 − 520 = 90 taka." },
  },
  {
    prompt: { bn: "৮৫০ টাকায় কেনা একটি ঘড়ি ৭৮০ টাকায় বিক্রি করলে ক্ষতি কত?", en: "A watch bought for 850 taka sells for 780 taka. What is the loss?" },
    options: [60, 65, 75, 70], unit: "taka", correct: 3,
    explanation: { bn: "ক্ষতি = ক্রয়মূল্য − বিক্রয়মূল্য = ৮৫০ − ৭৮০ = ৭০ টাকা।", en: "Loss is the cost price minus the selling price: 850 − 780 = 70 taka." },
  },
  {
    prompt: { bn: "একটি চেয়ার ৭৫০ টাকায় কিনে ৯০০ টাকায় বিক্রি করা হলো। লাভের হার কত?", en: "A chair costs 750 taka and sells for 900 taka. What is the profit rate?" },
    options: [15, 18, 20, 25], unit: "%", correct: 2,
    explanation: { bn: "লাভ ৯০০ − ৭৫০ = ১৫০ টাকা। লাভের হার ১৫০ ÷ ৭৫০ × ১০০ = ২০%।", en: "The profit is 900 − 750 = 150 taka. Relative to the cost, that is 150 ÷ 750 × 100 = 20%." },
  },
  {
    prompt: { bn: "১,২০০ টাকায় কেনা একটি পাখা ১,০২০ টাকায় বিক্রি করা হলো। ক্ষতির হার কত?", en: "A fan costs 1,200 taka and sells for 1,020 taka. What is the loss rate?" },
    options: [15, 18, 12, 20], unit: "%", correct: 0,
    explanation: { bn: "ক্ষতি ১,২০০ − ১,০২০ = ১৮০ টাকা। ক্ষতির হার ১৮০ ÷ ১,২০০ × ১০০ = ১৫%।", en: "The loss is 1,200 − 1,020 = 180 taka. Divide by cost: 180 ÷ 1,200 × 100 = 15%." },
  },
  {
    prompt: { bn: "২৫% লাভে একটি তাক ১,৫০০ টাকায় বিক্রি করা হলো। তাকটির ক্রয়মূল্য কত?", en: "A shelf sells for 1,500 taka at a 25% profit. What was its cost price?" },
    options: [1125, 1250, 1200, 1875], unit: "taka", correct: 2,
    explanation: { bn: "বিক্রয়মূল্য ক্রয়মূল্যের ১২৫%। তাই ক্রয়মূল্য ১,৫০০ ÷ ১.২৫ = ১,২০০ টাকা।", en: "The selling price is 125% of the cost. Divide 1,500 by 1.25 to get 1,200 taka." },
  },
] as const satisfies QuestionSet;
