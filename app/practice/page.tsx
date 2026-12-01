import { quizzes } from "@/lib/quiz/catalog";
import GuestPractice from "./guest-practice";

export default function GuestPracticePage() {
  return <GuestPractice quiz={quizzes[0]} />;
}
