import { Suspense } from "react";
import { getPapers } from "@/lib/study/papers";
import PapersScreen from "./papers-screen";

export const metadata = { title: "প্রশ্ন আর্কাইভ | অনুশীলন" };

async function Archive() {
  const papers = await getPapers();
  return <PapersScreen papers={papers ?? []} />;
}

export default function PapersPage() {
  return (
    <Suspense fallback={null}>
      <Archive />
    </Suspense>
  );
}
