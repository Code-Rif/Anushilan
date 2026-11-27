import { questions as percentages } from "./percentages";
import { questions as profitLoss } from "../../content/profit-loss-v1";
import { questions as interest } from "../../content/simple-interest-v1";
import type { QuestionSet } from "./content";

export const quizzes = [
  { key: "percentages-v1", title: { bn: "শতকরার অনুশীলন", en: "Percentage practice" }, questions: percentages },
  { key: "profit-loss-v1", title: { bn: "লাভ ও ক্ষতি", en: "Profit and loss" }, questions: profitLoss },
  { key: "simple-interest-v1", title: { bn: "সরল সুদ", en: "Simple interest" }, questions: interest },
] as const;

export function findQuiz(key: unknown) {
  return quizzes.find(quiz => quiz.key === key);
}

export function scoreAttempt(questions: QuestionSet, answers: readonly number[]) {
  return questions.filter((question, index) => answers[index] === question.correct).length;
}

export function readQuizAnswers(questions: QuestionSet, form: FormData): number[] | null {
  const answers = [];
  for (const [index, question] of questions.entries()) {
    const values = form.getAll("q" + index);
    const choice = question.options.findIndex((_, option) => String(option) === values[0]);
    if (values.length !== 1 || choice === -1) return null;
    answers.push(choice);
  }
  return answers;
}
