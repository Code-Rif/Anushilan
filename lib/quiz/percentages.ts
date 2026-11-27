import type { QuestionSet } from "./content";

// Saved attempts use option indexes. Publish a new quiz key when changing their meaning.
export const questions = [
  {
    prompt: { bn: "৬০০ টাকার একটি ব্যাগে ১৫% ছাড়। ছাড়ের পর দাম কত?", en: "A bag costs 600 taka before a 15% discount. How much do you pay?" },
    options: [90, 510, 540, 585], unit: "taka", correct: 1,
    explanation: { bn: "৬০০ টাকার ১৫% হলো ৯০ টাকা। তাই দিতে হবে ৬০০ − ৯০ = ৫১০ টাকা।", en: "15% of 600 is 90 taka. Subtract the discount to get 600 − 90 = 510 taka." },
  },
  {
    prompt: { bn: "একটি শ্রেণির ৪০ জন শিক্ষার্থীর মধ্যে ৩০ জন উপস্থিত। উপস্থিতির হার কত?", en: "Of 40 students in a class, 30 are present. What percentage attended?" },
    options: [25, 40, 70, 75], unit: "%", correct: 3,
    explanation: { bn: "উপস্থিত শিক্ষার্থীর সংখ্যা মোট সংখ্যা দিয়ে ভাগ করো। ৩০ ÷ ৪০ × ১০০ = ৭৫%।", en: "Divide the number present by the class size and multiply by 100. That gives 30 ÷ 40 × 100 = 75%." },
  },
  {
    prompt: { bn: "একটি বইয়ের দাম ২০০ টাকা থেকে বেড়ে ২৫০ টাকা হলো। দাম কত শতাংশ বেড়েছে?", en: "A book’s price rises from 200 to 250 taka. What is the percentage increase?" },
    options: [20, 50, 25, 80], unit: "%", correct: 2,
    explanation: { bn: "দাম বেড়েছে ৫০ টাকা। আগের দামের তুলনায় বৃদ্ধি ৫০ ÷ ২০০ × ১০০ = ২৫%।", en: "The increase is 50 taka. Divide by the original price to get 50 ÷ 200 × 100 = 25%." },
  },
  {
    prompt: { bn: "২০% ছাড়ের পর একটি ঘড়ির দাম ৬৪০ টাকা। ছাড়ের আগে দাম কত ছিল?", en: "A watch costs 640 taka after a 20% discount. What was its original price?" },
    options: [800, 768, 660, 512], unit: "taka", correct: 0,
    explanation: { bn: "৬৪০ টাকা মূল দামের ৮০%। মূল দাম ৬৪০ ÷ ০.৮ = ৮০০ টাকা।", en: "640 taka is 80% of the original price. Divide 640 by 0.8 to get 800 taka." },
  },
  {
    prompt: { bn: "১,০০০ টাকার একটি পণ্যে প্রথমে ১০% ও পরে নতুন দামের ওপর ২০% ছাড় দেওয়া হলো। শেষ দাম কত?", en: "An item costs 1,000 taka. A 10% discount is followed by 20% off the reduced price. What is the final price?" },
    options: [700, 800, 720, 900], unit: "taka", correct: 2,
    explanation: { bn: "প্রথম ছাড়ের পর দাম ৯০০ টাকা। দ্বিতীয় ছাড় ৯০০ টাকার ২০%, অর্থাৎ ১৮০ টাকা। শেষ দাম ৭২০ টাকা।", en: "The first discount brings the price to 900 taka. The second saves 20% of 900, or 180 taka, leaving 720 taka." },
  },
] as const satisfies QuestionSet;
