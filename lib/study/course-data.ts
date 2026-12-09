import "server-only";
import type { CourseDef, LectureDef } from "./courses";
import { courseBySlug } from "./courses";
import {
  SET_SIZE,
  getAttemptedQuestionIds,
  getCompletedLessonIds,
  getEnrollments,
  getLibrarySets,
  getPracticeIndex,
  getTopicRangeIds,
  getTopicSets,
  libraryGroups,
} from "./data";
import { lessonIds } from "./lessons";

// Render-ready course structures: every quiz set holds at most SET_SIZE
// questions, sets know whether the signed-in user has attempted them, and
// progress counts finished sets (+ finished lessons on the lesson track).

export type SetView = {
  key: string;
  topicName: string | null;
  count: number;
  href: string;
  done: boolean;
};

export type LectureView = {
  n: number;
  titleBn: string;
  titleEn: string;
  sets: SetView[];
  videoN?: number;
  section?: { bn: string; en: string };
};

export type CourseView = {
  course: CourseDef;
  lectures: LectureView[];
  librarySets: SetView[];
  totalSets: number;
  totalQuestions: number;
  lessonsTotal: number;
  lessonsDone: number;
  doneUnits: number;
  totalUnits: number;
  enrolled: boolean;
};

async function topicSets(
  topicId: number,
  topicName: string,
  attempted: Set<number> | null,
): Promise<SetView[]> {
  const data = await getTopicSets(topicId);
  if (!data) return [];
  return data.sets.map((set, i) => ({
    key: `t${topicId}-s${i}`,
    topicName,
    count: set.ids.length,
    href: `/quiz/topic/${topicId}?set=${i + 1}`,
    done: attempted ? set.ids.some((id) => attempted.has(id)) : false,
  }));
}

async function lectureView(
  lecture: LectureDef,
  topicNames: Map<number, string>,
  attempted: Set<number> | null,
): Promise<LectureView> {
  const sets: SetView[] = [];
  for (const topicId of lecture.topicIds) {
    const name = topicNames.get(topicId) ?? "";
    if (lecture.half) {
      const all = await getTopicSets(topicId);
      if (all) {
        const total = all.sets.reduce((sum, s) => sum + s.ids.length, 0);
        const firstLimit = Math.ceil(total / 2);
        const offset = lecture.half === "first" ? 0 : firstLimit;
        const limit = lecture.half === "first" ? firstLimit : total - firstLimit;
        const ids = (await getTopicRangeIds(topicId, offset, limit)) ?? [];
        if (ids.length > 0) {
          sets.push({
            key: `t${topicId}-${lecture.half}`,
            topicName: name,
            count: ids.length,
            href: `/quiz/topic/${topicId}?offset=${offset}&limit=${limit}`,
            done: attempted ? ids.some((id) => attempted.has(id)) : false,
          });
        }
      }
    } else {
      sets.push(...(await topicSets(topicId, name, attempted)));
    }
  }
  return { n: lecture.n, titleBn: lecture.titleBn, titleEn: lecture.titleEn, sets, videoN: lecture.videoN, section: lecture.section };
}

export async function getCourseView(
  slug: string,
  userId: string | null,
): Promise<CourseView | null> {
  const course = courseBySlug(slug);
  if (!course) return null;
  const index = await getPracticeIndex();
  if (!index) return null;
  const topicNames = new Map(index.topics.map((t) => [t.id, t.name]));
  const attempted = userId ? await getAttemptedQuestionIds(userId) : null;

  const lectures = await Promise.all(
    course.lectures.map((lecture) => lectureView(lecture, topicNames, attempted)),
  );

  const librarySets: SetView[] = [];
  if (course.includeLibrary) {
    for (const { group, slug: groupSlug } of libraryGroups) {
      const data = await getLibrarySets(group);
      if (!data) continue;
      data.sets.forEach((set, i) => {
        librarySets.push({
          key: `lib-${groupSlug}-${i}`,
          topicName: group,
          count: set.ids.length,
          href: `/quiz/library/${groupSlug}?set=${i + 1}`,
          done: attempted ? set.ids.some((id) => attempted.has(id)) : false,
        });
      });
    }
  }

  const allSets = [...lectures.flatMap((l) => l.sets), ...librarySets];
  const lessonsTotal = course.includeLessons ? lessonIds.length : 0;
  const completedLessons = userId ? await getCompletedLessonIds(userId) : null;
  const lessonsDone = course.includeLessons
    ? (completedLessons ?? []).filter((id) => lessonIds.includes(id)).length
    : 0;
  const doneSets = allSets.filter((s) => s.done).length;

  let enrolled = false;
  if (userId) {
    const enrollments = await getEnrollments(userId);
    enrolled = enrollments?.includes(course.slug) ?? false;
  }

  return {
    course,
    lectures,
    librarySets,
    totalSets: allSets.length,
    totalQuestions: allSets.reduce((sum, s) => sum + s.count, 0),
    lessonsTotal,
    lessonsDone,
    doneUnits: doneSets + lessonsDone,
    totalUnits: allSets.length + lessonsTotal,
    enrolled,
  };
}

// Lightweight progress for catalogue cards and the dashboard: counts of
// sets in the course and how many the user has attempted. (Lessons are
// counted only on the detail page, to keep the catalogue fast.)
export async function getCourseSetProgress(
  course: CourseDef,
  userId: string | null,
): Promise<{ totalSets: number; doneSets: number; totalQuestions: number }> {
  const index = await getPracticeIndex();
  if (!index) return { totalSets: 0, doneSets: 0, totalQuestions: 0 };
  const topicNames = new Map(index.topics.map((t) => [t.id, t.name]));
  const attempted = userId ? await getAttemptedQuestionIds(userId) : null;
  let totalSets = 0;
  let doneSets = 0;
  let totalQuestions = 0;
  for (const lecture of course.lectures) {
    const view = await lectureView(lecture, topicNames, attempted);
    totalSets += view.sets.length;
    doneSets += view.sets.filter((s) => s.done).length;
    totalQuestions += view.sets.reduce((sum, s) => sum + s.count, 0);
  }
  if (course.includeLibrary) {
    for (const { group } of libraryGroups) {
      const data = await getLibrarySets(group);
      if (!data) continue;
      totalSets += data.sets.length;
      totalQuestions += data.sets.reduce((sum, s) => sum + s.ids.length, 0);
      if (attempted) {
        doneSets += data.sets.filter((s) => s.ids.some((id) => attempted.has(id))).length;
      }
    }
  }
  return { totalSets, doneSets, totalQuestions };
}

export { SET_SIZE };
