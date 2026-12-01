import type { QuestionSet } from "../lib/quiz/content";

// Adapted from GSM8K test records 8, 10, 18, 24, 33 (one-based). See /licenses/gsm8k.txt.
export const questions = [
  {
    prompt: { bn: "২০০ জিবি ফাইল প্রতি মিনিটে ২ জিবি করে নামছে। ৪০% নামার পর ২০ মিনিট বিরতি দিয়ে শুরু থেকে পুরো ফাইল আবার নামাতে হলো। মোট কত মিনিট লাগল?", en: "A 200 GB file downloads at 2 GB per minute. After 40% downloads, there is a 20-minute pause and the entire download starts over. How many minutes elapse?" },
    options: [160, 120, 140, 180], unit: "number", correct: 0,
    explanation: { bn: "প্রথমবার ৮০ জিবিতে ৪০ মিনিট, বিরতি ২০ মিনিট, পুরো ফাইলে ১০০ মিনিট। মোট ১৬০ মিনিট।", en: "The first 80 GB take 40 minutes. Add the 20-minute pause and the full 100-minute download to get 160." },
  },
  {
    prompt: { bn: "সপ্তাহে প্রথম ৪০ ঘণ্টার মজুরি ঘণ্টায় ১০০ টাকা। অতিরিক্ত সময়ের হার স্বাভাবিকের ১.২ গুণ। ৪৫ ঘণ্টা কাজের মজুরি কত টাকা?", en: "The first 40 hours pay 100 taka per hour. Overtime pays 1.2 times that rate. What are the earnings in taka for a 45-hour week?" },
    options: [4500, 4800, 5400, 4600], unit: "taka", correct: 3,
    explanation: { bn: "স্বাভাবিক মজুরি ৪,০০০ টাকা। অতিরিক্ত ৫ ঘণ্টায় ৬০০ টাকা। মোট ৪,৬০০ টাকা।", en: "Regular pay is 4,000 taka. Five extra hours at 120 add 600, giving 4,600 taka." },
  },
  {
    prompt: { bn: "সপ্তাহে ৩৫ ঘণ্টা ঘণ্টায় ২০০ টাকায় পড়ানো এবং ১৫ ঘণ্টা ঘণ্টায় ৩০০ টাকায় প্রশিক্ষণ দেওয়া হয়। এভাবে ৫০ সপ্তাহে মোট আয় কত টাকা?", en: "A tutor teaches 35 hours weekly at 200 taka per hour and coaches 15 hours at 300 taka per hour. What are the earnings in taka over 50 weeks?" },
    options: [350000, 575000, 450000, 750000], unit: "taka", correct: 1,
    explanation: { bn: "সাপ্তাহিক আয় ৭,০০০ + ৪,৫০০ = ১১,৫০০ টাকা। ৫০ সপ্তাহে ৫৭৫,০০০ টাকা।", en: "Weekly earnings are 7,000 + 4,500 = 11,500 taka. Multiply by 50 for 575,000 taka." },
  },
  {
    prompt: { bn: "একটি মোমবাতি জ্বললে ঘণ্টায় ২ সেমি ছোট হয়। দুপুর ১টা থেকে বিকেল ৫টা পর্যন্ত জ্বললে কত সেমি ছোট হবে?", en: "A candle loses 2 cm of height per hour. How many centimetres does it lose if it burns from 1 pm to 5 pm?" },
    options: [8, 4, 6, 10], unit: "number", correct: 0,
    explanation: { bn: "সময় ৪ ঘণ্টা। উচ্চতা কমে ৪ × ২ = ৮ সেমি।", en: "Four hours at 2 cm per hour reduce its height by 8 cm." },
  },
  {
    prompt: { bn: "একজন কর্মী প্রতিদিন ১০টি যন্ত্রের প্রতিটিতে আধা ঘণ্টা করে কাজ করেন। সাত দিনে মোট কত ঘণ্টা কাজ করেন?", en: "A technician spends half an hour on each of ten machines every day. How many hours does this take over seven days?" },
    options: [17.5, 50, 35, 70], unit: "number", correct: 2,
    explanation: { bn: "দিনে লাগে ১০ × ০.৫ = ৫ ঘণ্টা। সাত দিনে ৩৫ ঘণ্টা।", en: "The machines take five hours each day, or 35 hours in seven days." },
  },
] as const satisfies QuestionSet;
