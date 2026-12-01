import type { QuestionSet } from "../lib/quiz/content";

// Adapted from GSM8K test records 3, 11, 15, 16, 25 (one-based). See /licenses/gsm8k.txt.
export const questions = [
  {
    prompt: { bn: "৮০ হাজার টাকায় একটি যন্ত্র কিনে মেরামতে ৫০ হাজার টাকা ব্যয় করা হলো। ক্রয়মূল্যের চেয়ে ১৫০% বেশি দামে বিক্রি করলে লাভ কত হাজার টাকা?", en: "A machine costs 80 thousand taka and repairs cost another 50 thousand. It sells for 150% above its purchase price. What is the profit in thousands of taka?" },
    options: [70, 20, 50, 120], unit: "number", correct: 0,
    explanation: { bn: "বিক্রয়মূল্য ৮০ × ২.৫ = ২০০ হাজার। খরচ ১৩০ হাজার বাদে লাভ ৭০ হাজার টাকা।", en: "It sells for 2.5 × 80 = 200 thousand. Subtract total costs of 130 thousand to get 70 thousand." },
  },
  {
    prompt: { bn: "প্রথম মাসে একটি অ্যাপ ৬০ বার ডাউনলোড হলো। দ্বিতীয় মাসে তার তিন গুণ, তৃতীয় মাসে দ্বিতীয় মাসের চেয়ে ৩০% কম। তিন মাসে মোট কতবার ডাউনলোড হলো?", en: "An app records 60 downloads in month one. Month two triples that count and month three falls 30% from month two. How many downloads occur in total?" },
    options: [306, 342, 366, 420], unit: "number", correct: 2,
    explanation: { bn: "দ্বিতীয় মাসে ১৮০, তৃতীয় মাসে ১৮০ × ০.৭ = ১২৬। মোট ৩৬৬।", en: "The second month has 180 and the third has 126. Adding 60 + 180 + 126 gives 366." },
  },
  {
    prompt: { bn: "২০ জন শিক্ষার্থীর ২০% বাংলা নিল। বাকিদের ২৫% ইংরেজি নিল। অন্য সবাই গণিত নিলে মোট শিক্ষার্থীর কত শতাংশ গণিত নিল?", en: "Of 20 students, 20% choose Bangla. Of those remaining, 25% choose English. Everyone else chooses maths. What percentage of all students choose maths?" },
    options: [55, 65, 75, 60], unit: "%", correct: 3,
    explanation: { bn: "বাংলায় ৪ জন, ইংরেজিতে ১৬ জনের ২৫% অর্থাৎ ৪ জন। গণিতে ১২ জন, যা মোটের ৬০%।", en: "Four choose Bangla and four choose English. The remaining 12 out of 20 represent 60%." },
  },
  {
    prompt: { bn: "একটি পণ্যে ৫,০০০ টাকার ওপর ২.৫% লাভ হয়। অন্যটিতে ৮,০০০ টাকার ওপর ১.২% লাভ হয়। বেশি লাভের বিকল্পটি নিলে লাভ কত টাকা?", en: "One trade earns 2.5% on 5,000 taka. Another earns 1.2% on 8,000 taka. How many taka does the more profitable trade earn?" },
    options: [96, 125, 192, 221], unit: "taka", correct: 1,
    explanation: { bn: "লাভ যথাক্রমে ১২৫ ও ৯৬ টাকা। বেশি লাভ ১২৫ টাকা।", en: "The gains are 5,000 × 0.025 = 125 and 8,000 × 0.012 = 96 taka. The larger gain is 125." },
  },
  {
    prompt: { bn: "২৫% ছাড়ে একটি বইয়ের দাম ১৯৫ টাকা। ছাড়ের আগে দাম কত টাকা ছিল?", en: "After a 25% discount a book costs 195 taka. What was its original price in taka?" },
    options: [220, 243.75, 260, 250], unit: "taka", correct: 2,
    explanation: { bn: "১৯৫ টাকা মূল দামের ৭৫%। মূল দাম ১৯৫ ÷ ০.৭৫ = ২৬০ টাকা।", en: "The paid price represents 75% of the original. Divide 195 by 0.75 to get 260 taka." },
  },
] as const satisfies QuestionSet;
