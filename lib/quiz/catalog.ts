import { questions as percentages } from "./percentages";
import { questions as profitLoss } from "../../content/profit-loss-v1";
import { questions as interest } from "../../content/simple-interest-v1";
import type { QuestionSet } from "./content";
import { questions as marketBills } from "../../content/market-bills-v1";
import { questions as timeDistance } from "../../content/time-distance-v1";
import { questions as ratioMixtures } from "../../content/ratio-mixtures-v1";
import { questions as stockCounts } from "../../content/stock-counts-v1";
import { questions as appliedPercent } from "../../content/applied-percent-v1";
import { questions as workRates } from "../../content/work-rates-v1";

export const foundationQuizzes = [
  { key: "percentages-v1", title: { bn: "শতকরার অনুশীলন", en: "Percentage practice" }, questions: percentages },
  { key: "profit-loss-v1", title: { bn: "লাভ ও ক্ষতি", en: "Profit and loss" }, questions: profitLoss },
  { key: "simple-interest-v1", title: { bn: "সরল সুদ", en: "Simple interest" }, questions: interest },
] as const;

export const quizzes = [
  ...foundationQuizzes,
  { key: "market-bills-v1", title: { bn: "বাজারের হিসাব", en: "Market bills" }, questions: marketBills, source: "GSM8K" },
  { key: "time-distance-v1", title: { bn: "সময় ও দূরত্ব", en: "Time and distance" }, questions: timeDistance, source: "GSM8K" },
  { key: "ratio-mixtures-v1", title: { bn: "অনুপাত ও মিশ্রণ", en: "Ratios and mixtures" }, questions: ratioMixtures, source: "GSM8K" },
  { key: "stock-counts-v1", title: { bn: "মজুত ও বণ্টন", en: "Stock and distribution" }, questions: stockCounts, source: "GSM8K" },
  { key: "applied-percent-v1", title: { bn: "শতকরার প্রয়োগ", en: "Applied percentages" }, questions: appliedPercent, source: "GSM8K" },
  { key: "work-rates-v1", title: { bn: "কাজ ও হারের হিসাব", en: "Work and rates" }, questions: workRates, source: "GSM8K" },
] as const;

export function findQuiz(key: unknown) {
  return quizzes.find(quiz => quiz.key === key);
}

export function scoreAttempt(questions: readonly QuestionSet[number][], answers: readonly number[]) {
  return questions.filter((question, index) => answers[index] === question.correct).length;
}

export function readQuizAnswers(questions: readonly QuestionSet[number][], form: FormData): number[] | null {
  const answers = [];
  for (const [index, question] of questions.entries()) {
    const values = form.getAll("q" + index);
    const choice = question.options.findIndex((_, option) => String(option) === values[0]);
    if (values.length !== 1 || choice === -1) return null;
    answers.push(choice);
  }
  return answers;
}
