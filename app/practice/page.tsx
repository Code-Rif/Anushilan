import { Suspense } from "react";
import { getPracticeIndex } from "@/lib/study/data";
import PracticeScreen from "./practice-screen";

export const metadata = { title: "অনুশীলন | অনুশীলন" };

async function Practice() {
  const index = await getPracticeIndex();
  return <PracticeScreen subjects={index?.subjects ?? []} library={index?.library ?? []} />;
}

export default function PracticePage() {
  return (
    <Suspense fallback={null}>
      <Practice />
    </Suspense>
  );
}
