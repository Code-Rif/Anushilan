import { foundationQuizzes as quizzes } from "@/lib/quiz/catalog";
import { homeText } from "../home-text";
import PracticeSheet from "../practice/practice-sheet";

const paper = {
  key: "mixed",
  title: { bn: homeText.bn.mock, en: homeText.en.mock },
  questions: quizzes[0].questions.flatMap((_, index) =>
    quizzes.map(quiz => ({ ...quiz.questions[index], topicKey: quiz.key }))),
};

export default function MockTestPage() {
  return <PracticeSheet quiz={paper} guest mixed />;
}
