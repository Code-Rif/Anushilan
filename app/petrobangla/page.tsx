import { Suspense } from "react";
import { getPracticeIndex } from "@/lib/study/data";
import { getPapers } from "@/lib/study/papers";
import PetrobanglaScreen from "./petrobangla-screen";

export const metadata = { title: "পেট্রোবাংলা প্রস্তুতি | অনুশীলন" };

// The Energy & Petrobangla GK topic (deliverable of the Petrobangla track).
const ENERGY_TOPIC_ID = 174;

async function Explainer() {
  const [index, papers] = await Promise.all([getPracticeIndex(), getPapers()]);
  const energyCount =
    index?.topics.find((topic) => topic.id === ENERGY_TOPIC_ID)?.count ?? 0;
  // Real archive numbers, read live: only govt papers (Petrobangla and its
  // companies) and only approved links — what a student can actually sit.
  // The two model tests (মক) are excluded: this count is a claim about
  // genuine previous papers only.
  const govtPapers = (papers ?? []).filter(
    (paper) => paper.examType === "govt" && !paper.slug.includes("mock"),
  );
  const papersCount = govtPapers.length;
  const papersQuestions = govtPapers.reduce(
    (sum, paper) => sum + paper.approvedCount,
    0,
  );
  return (
    <PetrobanglaScreen
      energyCount={energyCount}
      papersCount={papersCount}
      papersQuestions={papersQuestions}
    />
  );
}

export default function PetrobanglaPage() {
  return (
    <Suspense fallback={null}>
      <Explainer />
    </Suspense>
  );
}
