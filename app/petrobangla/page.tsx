import { Suspense } from "react";
import { getPracticeIndex } from "@/lib/study/data";
import PetrobanglaScreen from "./petrobangla-screen";

export const metadata = { title: "পেট্রোবাংলা প্রস্তুতি | অনুশীলন" };

// The Energy & Petrobangla GK topic (deliverable of the Petrobangla track).
const ENERGY_TOPIC_ID = 174;

async function Explainer() {
  const index = await getPracticeIndex();
  const energyCount =
    index?.topics.find((topic) => topic.id === ENERGY_TOPIC_ID)?.count ?? 0;
  return <PetrobanglaScreen energyCount={energyCount} />;
}

export default function PetrobanglaPage() {
  return (
    <Suspense fallback={null}>
      <Explainer />
    </Suspense>
  );
}
