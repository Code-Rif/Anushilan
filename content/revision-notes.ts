import type { quizzes } from "../lib/quiz/catalog";

type Note = {
  summary: string;
  rule: string;
  formula: string;
  example: string;
  calculation: string;
  tip: string;
};

export const notes = {
  "market-bills-v1": {
    bn: {
      summary: "দর ও পরিমাণ থেকে মোট বিল বের করো।",
      rule: "প্রতিটি পণ্যের একক দরকে তার পরিমাণ দিয়ে গুণ করো।",
      formula: "মোট বিল = প্রতিটি পণ্যের খরচের যোগফল",
      example: "৩০ টাকার ৩টি খাতা ও ১০ টাকার ২টি কলমের দাম কত?",
      calculation: "৩ × ৩০ + ২ × ১০ = ১১০ টাকা।",
      tip: "দরটি প্রতি পিস না প্রতি ডজন তা দেখে নাও।",
    },
    en: {
      summary: "Calculate a bill from prices and quantities.",
      rule: "Multiply each unit price by its quantity.",
      formula: "Bill = sum of the item subtotals",
      example: "What do three 30-taka books and two 10-taka pens cost?",
      calculation: "3 × 30 + 2 × 10 = 110 taka.",
      tip: "Check whether the price is per item or per dozen.",
    },
  },
  "time-distance-v1": {
    bn: {
      summary: "গতি, সময় ও যাত্রাবিরতির হিসাব করো।",
      rule: "প্রতিটি ধাপের গতি ও সময় থেকে দূরত্ব বের করো।",
      formula: "গড় গতি = মোট দূরত্ব ÷ মোট সময়",
      example: "২ ঘণ্টায় ৬০ কিমি ও পরের ১ ঘণ্টায় ৪৫ কিমি গেলে গড় গতি কত?",
      calculation: "১০৫ ÷ ৩ = ৩৫ কিমি/ঘণ্টা।",
      tip: "ঘণ্টায় গতি দেওয়া থাকলে সময়কে ঘণ্টায় নাও।",
    },
    en: {
      summary: "Find speeds, journey times and distances between stops.",
      rule: "Find each leg’s distance from its speed and duration.",
      formula: "Average speed = total distance ÷ total time",
      example: "A bus covers 60 km in two hours and 45 in the next hour. What is its average speed?",
      calculation: "105 ÷ 3 = 35 km/h.",
      tip: "Use hours with speeds stated per hour.",
    },
  },
  "ratio-mixtures-v1": {
    bn: {
      summary: "অনুপাতের ভাগ ও মিশ্রণের উপাদান নির্ণয় করো।",
      rule: "মোট পরিমাণকে অনুপাতের ভাগগুলোর যোগফল দিয়ে ভাগ করো।",
      formula: "এক ভাগ = মোট ÷ ভাগের যোগফল",
      example: "২ : ৩ অনুপাতে ৪৫ লিটার ভাগ করলে বড় অংশ কত?",
      calculation: "এক ভাগ ৯ লিটার। বড় অংশ ৩ × ৯ = ২৭ লিটার।",
      tip: "দুই অংশ যোগ করে মূল পরিমাণের সঙ্গে মেলাও।",
    },
    en: {
      summary: "Find proportional shares and amounts in mixtures.",
      rule: "Divide the total by the sum of the ratio parts.",
      formula: "One part = total ÷ sum of parts",
      example: "Split 45 litres in the ratio 2 to 3. How large is the bigger share?",
      calculation: "One part is 9 litres. Three parts give 27 litres.",
      tip: "Add the shares to check the original total.",
    },
  },
  "stock-counts-v1": {
    bn: {
      summary: "ব্যবহার ও বিক্রির পরে কত থাকে তা বের করো।",
      rule: "প্রতিটি লেনদেনের পরে নতুন মজুত লিখে রাখো।",
      formula: "শেষ মজুত = শুরু + প্রাপ্তি − ব্যবহার",
      example: "৫০টি খাতার সঙ্গে ১২টি এল, পরে ১৭টি বিলি হলো। কতটি আছে?",
      calculation: "৫০ + ১২ − ১৭ = ৪৫টি।",
      tip: "শুরুর পরিমাণ জানতে শেষ থেকে উল্টো পথে এগোও।",
    },
    en: {
      summary: "Track quantities through use, sales and deliveries.",
      rule: "Update the stock after each transaction.",
      formula: "Closing stock = opening stock + receipts − use",
      example: "A store starts with 50 books, receives 12 and issues 17. How many remain?",
      calculation: "50 + 12 − 17 = 45 books.",
      tip: "To find the opening stock, reverse each step.",
    },
  },
  "applied-percent-v1": {
    bn: {
      summary: "পরপর পরিবর্তনে শতকরার ভিত্তি চেনো।",
      rule: "পরপর দুটি পরিবর্তনে দ্বিতীয় হারটি পরিবর্তিত পরিমাণের ওপর প্রয়োগ করো।",
      formula: "নতুন পরিমাণ = আগের পরিমাণ × (১ + হার/১০০)",
      example: "১০০ টাকার দাম ২০% বাড়ার পর ১০% কমলে কত হয়?",
      calculation: "১২০ × ০.৯ = ১০৮ টাকা।",
      tip: "ছাড়ের আগে দাম জানতে ছাড়-পরবর্তী দামকে অবশিষ্ট ভগ্নাংশ দিয়ে ভাগ করো।",
    },
    en: {
      summary: "Identify the base for each percentage change.",
      rule: "Apply the second rate to the updated amount.",
      formula: "After an increase = previous amount × (1 + rate/100)",
      example: "A 100-taka price rises 20%, then falls 10%. What is the final price?",
      calculation: "120 × 0.9 = 108 taka.",
      tip: "For an original price, divide the sale price by the fraction retained.",
    },
  },
  "work-rates-v1": {
    bn: {
      summary: "বিভিন্ন হারে কাজ, মজুরি ও সময় হিসাব করো।",
      rule: "প্রতিটি সময়পর্বে হার দিয়ে সময়কে গুণ করো, তারপর ফলগুলো যোগ করো।",
      formula: "কাজ = হার × সময়",
      example: "প্রথম ২ ঘণ্টায় ঘণ্টায় ৮টি, পরের ৩ ঘণ্টায় ঘণ্টায় ৬টি ফাইল দেখলে মোট কতটি দেখা হয়?",
      calculation: "২ × ৮ + ৩ × ৬ = ৩৪টি।",
      tip: "বিরতির সময় মোট অতিবাহিত সময়ে যোগ হয়।",
    },
    en: {
      summary: "Combine work, time and pay at different rates.",
      rule: "Multiply rate by time for each period, then add the results.",
      formula: "Work = rate × time",
      example: "A clerk checks eight files per hour for two hours, then six per hour for three hours. How many files are checked?",
      calculation: "2 × 8 + 3 × 6 = 34 files.",
      tip: "Include breaks when calculating total elapsed time.",
    },
  },
  "percentages-v1": {
    bn: {
      summary: "ছাড়, মূল্যবৃদ্ধি ও শতকরা পরিবর্তন হিসাব করো।",
      rule: "শতকরা হার বের করতে প্রথমে ঠিক করো কোন পরিমাণটি ১০০% হিসেবে ধরবে। মূল্য পরিবর্তনের ক্ষেত্রে এটি আগের দাম।",
      formula: "পরিবর্তনের হার = পরিবর্তনের পরিমাণ ÷ আগের দাম × ১০০",
      example: "একটি বইয়ের দাম ২৪০ টাকা থেকে কমে ২০৪ টাকা হলো। ছাড়ের হার কত?",
      calculation: "দাম কমেছে ২৪০ − ২০৪ = ৩৬ টাকা। আগের দামের তুলনায় ছাড় ৩৬ ÷ ২৪০ × ১০০ = ১৫%।",
      tip: "মিলিয়ে দেখো: ২৪০ টাকার ৮৫% হলো ২০৪ টাকা।",
    },
    en: {
      summary: "Work out discounts, price increases and percentage changes.",
      rule: "Identify the amount that represents 100%. For a change in price, use the original price as the base.",
      formula: "Discount rate (%) = amount saved ÷ original price × 100",
      example: "A book falls in price from 240 taka to 204 taka. What percentage discount did the shop give?",
      calculation: "The saving is 240 − 204 = 36 taka. Divide by the original price to get 36 ÷ 240 × 100 = 15% off.",
      tip: "Check the result by taking 85% of 240. It gives the sale price of 204 taka.",
    },
  },
  "profit-loss-v1": {
    bn: {
      summary: "ক্রয়মূল্য থেকে লাভ, ক্ষতি ও তাদের হার বের করো।",
      rule: "বিক্রয়মূল্য বেশি হলে পার্থক্যটি লাভ। ক্রয়মূল্য বেশি হলে পার্থক্যটি ক্ষতি। দুই ক্ষেত্রেই হার বের করার ভিত্তি ক্রয়মূল্য।",
      formula: "লাভের হার = লাভ ÷ ক্রয়মূল্য × ১০০",
      example: "একজন দোকানি ৪৮০ টাকায় একটি বাতি কিনে ৫৪০ টাকায় বিক্রি করলেন। লাভের হার কত?",
      calculation: "লাভ ৫৪০ − ৪৮০ = ৬০ টাকা। লাভের হার ৬০ ÷ ৪৮০ × ১০০ = ১২.৫%।",
      tip: "একই বাতি ৪২০ টাকায় বিক্রি করলে ৬০ টাকা ক্ষতি হতো। তখন ক্ষতির হারও হতো ১২.৫%।",
    },
    en: {
      summary: "Use cost price to calculate profit, loss and their rates.",
      rule: "A selling price above cost gives a profit. A selling price below cost gives a loss. Use the cost price as the base for either rate.",
      formula: "Profit rate = profit ÷ cost price × 100",
      example: "A shopkeeper buys a lamp for 480 taka and sells it for 540 taka. What is the profit rate?",
      calculation: "The profit is 540 − 480 = 60 taka. The profit rate is 60 ÷ 480 × 100 = 12.5%.",
      tip: "Selling the same lamp for 420 taka would give a 60 taka loss. The loss rate would also be 12.5%.",
    },
  },
  "simple-interest-v1": {
    bn: {
      summary: "মূলধন, বার্ষিক হার ও সময় থেকে সরল সুদ বের করো।",
      rule: "সরল সুদে প্রতি বছরের সুদ মূল মূলধনের ওপর হিসাব করা হয়। হার বার্ষিক হলে সময়কে বছরে প্রকাশ করো।",
      formula: "সুদ = মূলধন × বার্ষিক শতকরা হার × সময় (বছর) ÷ ১০০",
      example: "বার্ষিক ৮% সরল সুদে ২,৫০০ টাকা ১৮ মাস রাখলে কত সুদ পাওয়া যাবে?",
      calculation: "১৮ মাস = ১৮ ÷ ১২ = ১.৫ বছর। সুদ ২,৫০০ × ৮ × ১.৫ ÷ ১০০ = ৩০০ টাকা।",
      tip: "মোট টাকা জানতে মূলধন যোগ করো। এখানে মোট ২,৫০০ + ৩০০ = ২,৮০০ টাকা।",
    },
    en: {
      summary: "Calculate interest from principal, annual rate and time.",
      rule: "Simple interest uses the original principal each year. When the rate is annual, express the time in years.",
      formula: "Interest = principal × annual rate (%) × years ÷ 100",
      example: "How much simple interest does 2,500 taka earn in 18 months at 8% per year?",
      calculation: "18 months is 18 ÷ 12 = 1.5 years. The interest is 2,500 × 8 × 1.5 ÷ 100 = 300 taka.",
      tip: "For the final balance, add the principal. Here the balance is 2,500 + 300 = 2,800 taka.",
    },
  },
} satisfies Record<(typeof quizzes)[number]["key"], Record<"bn" | "en", Note>>;
