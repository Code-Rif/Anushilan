import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getCurrentUser, getNotebookEntries } from "@/lib/study/data";
import NotebookScreen from "./notebook-screen";

export const metadata = { title: "ভুলের খাতা | অনুশীলন" };

async function Notebook() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  const entries = await getNotebookEntries(user.id);
  return <NotebookScreen entries={entries ?? []} />;
}

export default function NotebookPage() {
  return (
    <Suspense fallback={null}>
      <Notebook />
    </Suspense>
  );
}
