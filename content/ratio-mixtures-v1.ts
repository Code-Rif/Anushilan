import type { QuestionSet } from "../lib/quiz/content";

// Adapted from GSM8K test records 2, 7, 21, 31, 34 (one-based). See /licenses/gsm8k.txt.
export const questions = [
  {
    prompt: { bn: "একটি পোশাকে ২ মিটার নীল কাপড় আর তার অর্ধেক সাদা কাপড় লাগে। মোট কত মিটার কাপড় লাগে?", en: "A garment uses 2 metres of blue fabric and half as much white fabric. How many metres does it use altogether?" },
    options: [1, 2, 4, 3], unit: "number", correct: 3,
    explanation: { bn: "সাদা কাপড় ২ ÷ ২ = ১ মিটার। মোট ২ + ১ = ৩ মিটার।", en: "White fabric accounts for one metre. Adding the two blue metres gives three metres." },
  },
  {
    prompt: { bn: "ছোট খামারে ২০টি ভেড়া। মাঝারি খামারে তার চার গুণ, বড় খামারে মাঝারির দ্বিগুণ। তিনটিতে মোট কতটি ভেড়া?", en: "A small farm has 20 sheep. A medium farm has four times as many, and a large farm has twice the medium farm’s number. How many sheep are there altogether?" },
    options: [140, 240, 260, 280], unit: "number", correct: 2,
    explanation: { bn: "মাঝারিতে ৮০টি, বড়টিতে ১৬০টি। মোট ২০ + ৮০ + ১৬০ = ২৬০টি।", en: "The medium farm has 80 and the large farm 160. Adding all three gives 260." },
  },
  {
    prompt: { bn: "৯ লিটার শরবতের দুই-তৃতীয়াংশ পানি। এর সঙ্গে ১৫ লিটার অন্য শরবত মেশানো হলো যার তিন-পঞ্চমাংশ পানি। মিশ্রণে কত লিটার পানি?", en: "Nine litres of one drink are two-thirds water. Fifteen litres of another are three-fifths water. How many litres of water are in the combined drink?" },
    options: [12, 15, 14, 18], unit: "number", correct: 1,
    explanation: { bn: "প্রথমটিতে ৬ লিটার, দ্বিতীয়টিতে ৯ লিটার পানি। মোট ১৫ লিটার।", en: "The drinks contribute 9 × 2/3 = 6 and 15 × 3/5 = 9 litres of water, giving 15 litres." },
  },
  {
    prompt: { bn: "দুই ব্যক্তির বয়সের অনুপাত ৭ : ১১ এবং যোগফল ৭২ বছর। ১০ বছর পরে বড়জনের বয়স কত বছর হবে?", en: "Two ages are in the ratio 7 to 11 and total 72 years. How old will the older person be in ten years?" },
    options: [54, 44, 50, 58], unit: "number", correct: 0,
    explanation: { bn: "এক ভাগ ৭২ ÷ ১৮ = ৪ বছর। বড়জনের বয়স হবে ১১ × ৪ + ১০ = ৫৪ বছর।", en: "Each part is 72 ÷ 18 = 4 years. The older person will be 11 × 4 + 10 = 54." },
  },
  {
    prompt: { bn: "এক বাক্সে মোট ১১০টি সাদা ও কালো বোতাম। সাদা বোতাম কালোর চেয়ে ৩০টি বেশি। সাদা বোতাম কতটি?", en: "A box holds 110 black and white buttons. There are 30 more white buttons than black. How many are white?" },
    options: [40, 55, 70, 80], unit: "number", correct: 2,
    explanation: { bn: "অতিরিক্ত ৩০টি বাদ দিলে দুই রঙের সমান অংশ ৪০টি করে। সাদা ৪০ + ৩০ = ৭০টি।", en: "Removing the 30 extra white buttons leaves two equal groups of 40. White buttons total 70." },
  },
] as const satisfies QuestionSet;
