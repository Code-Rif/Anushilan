import type { QuestionSet } from "../lib/quiz/content";

export const questions = [
  {
    prompt: { bn: "বার্ষিক ৫% সরল সুদে ৪,০০০ টাকার ৩ বছরের সুদ কত?", en: "How much simple interest does 4,000 taka earn at 5% per year for 3 years?" },
    options: [200, 400, 600, 4600], unit: "taka", correct: 2,
    explanation: { bn: "এক বছরের সুদ ৪,০০০ × ০.০৫ = ২০০ টাকা। তিন বছরের সুদ ২০০ × ৩ = ৬০০ টাকা।", en: "One year's interest is 4,000 × 0.05 = 200 taka. Three years earn 200 × 3 = 600 taka." },
  },
  {
    prompt: { bn: "বার্ষিক ৮% সরল সুদে ৫,০০০ টাকা ঋণ নিলে ২ বছর পর সুদসহ কত টাকা ফেরত দিতে হবে?", en: "A loan of 5,000 taka carries 8% annual simple interest. What is the total repayment after 2 years?" },
    options: [5400, 5800, 800, 6000], unit: "taka", correct: 1,
    explanation: { bn: "সুদ ৫,০০০ × ০.০৮ × ২ = ৮০০ টাকা। মোট ফেরত দিতে হবে ৫,০০০ + ৮০০ = ৫,৮০০ টাকা।", en: "The interest is 5,000 × 0.08 × 2 = 800 taka. Repayment is 5,000 + 800 = 5,800 taka." },
  },
  {
    prompt: { bn: "বার্ষিক ৬% সরল সুদে ৩ বছরে ৫৪০ টাকা সুদ হলে মূলধন কত?", en: "At 6% annual simple interest, a deposit earns 540 taka in 3 years. What was the principal?" },
    options: [3000, 3240, 9000, 1800], unit: "taka", correct: 0,
    explanation: { bn: "তিন বছরের সুদ মূলধনের ৬% × ৩ = ১৮%। মূলধন ৫৪০ ÷ ০.১৮ = ৩,০০০ টাকা।", en: "Three years earn 6% × 3 = 18% of the principal. Divide 540 by 0.18 to get 3,000 taka." },
  },
  {
    prompt: { bn: "৮,০০০ টাকায় ২ বছরে ৯৬০ টাকা সরল সুদ হলে বার্ষিক সুদের হার কত?", en: "A principal of 8,000 taka earns 960 taka in simple interest over 2 years. What is the annual rate?" },
    options: [12, 8, 5, 6], unit: "%", correct: 3,
    explanation: { bn: "এক বছরের সুদ ৯৬০ ÷ ২ = ৪৮০ টাকা। বার্ষিক হার ৪৮০ ÷ ৮,০০০ × ১০০ = ৬%।", en: "Annual interest is 960 ÷ 2 = 480 taka. The annual rate is 480 ÷ 8,000 × 100 = 6%." },
  },
  {
    prompt: { bn: "৬,০০০ টাকা ২ বছরের জন্য জমা রাখলে বার্ষিক ৭% সরল সুদে ৫% হারের চেয়ে কত টাকা বেশি সুদ পাওয়া যাবে?", en: "For a 6,000 taka deposit held for 2 years, how much more simple interest does 7% per year pay than 5%?" },
    options: [120, 360, 840, 240], unit: "taka", correct: 3,
    explanation: { bn: "হারের পার্থক্য ৭% − ৫% = ২%। অতিরিক্ত সুদ ৬,০০০ × ০.০২ × ২ = ২৪০ টাকা।", en: "The rates differ by 2 percentage points. The extra interest is 6,000 × 0.02 × 2 = 240 taka." },
  },
] as const satisfies QuestionSet;
