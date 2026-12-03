import { Suspense } from "react";
import { getCurrentUser, getCompletedLessonIds, getPracticeIndex } from "@/lib/study/data";
import LessonList from "./lesson-list";

export const metadata = { title: "পাঠসমূহ | অনুশীলন" };

async function Lessons() {
  const user = await getCurrentUser();
  const [completed, index] = await Promise.all([
    user ? getCompletedLessonIds(user.id) : Promise.resolve([] as string[]),
    getPracticeIndex(),
  ]);
  const topicIdByName: Record<string, number> = {};
  for (const topic of index?.topics ?? []) topicIdByName[topic.name] = topic.id;
  return (
    <LessonList
      initialCompleted={completed ?? []}
      signedIn={user !== null}
      topicIdByName={topicIdByName}
    />
  );
}

export default function LessonsPage() {
  return (
    <Suspense fallback={null}>
      <Lessons />
    </Suspense>
  );
}
