import { Suspense } from "react";
import { getPracticeIndex } from "@/lib/study/data";
import HomeScreen from "./home-screen";
import HomeSections from "./home-sections";

export const metadata = {
  title: "অনুশীলন | সরকারি চাকরির প্রস্তুতি",
  description: "বাংলায় সরকারি চাকরির পরীক্ষার প্রস্তুতি ও নমুনা প্রশ্ন।",
};

// The BCS Bangla set: topics whose names are in Bangla script, plus the one
// Latin-named Bangla lecture ("Lecture 2").
function isBanglaTopic(name: string) {
  return /[\u0980-\u09FF]/.test(name) || name === "Lecture 2";
}

async function HomeData() {
  const index = await getPracticeIndex();
  if (!index) return null;
  const bangla = index.topics.filter((topic) => isBanglaTopic(topic.name));
  return (
    <HomeSections
      totalQuestions={index.totalQuestions}
      topicCount={index.topics.length}
      bcsTopicCount={bangla.length}
      bcsQuestions={bangla.reduce((sum, topic) => sum + topic.count, 0)}
      libraryQuestions={index.library.reduce((sum, group) => sum + group.count, 0)}
    />
  );
}

export default function Home() {
  return (
    <HomeScreen>
      <Suspense fallback={null}>
        <HomeData />
      </Suspense>
    </HomeScreen>
  );
}
