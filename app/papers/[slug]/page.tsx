import { Suspense } from "react";
import { notFound } from "next/navigation";
import { getPaperBySlug } from "@/lib/study/papers";
import { getCurrentUser } from "@/lib/study/data";
import PaperDetail from "./paper-detail";

export const instant = false;

export async function generateMetadata(props: PageProps<"/papers/[slug]">) {
  const { slug } = await props.params;
  const paper = await getPaperBySlug(slug, null);
  return { title: paper ? `${paper.title} | অনুশীলন` : "প্রশ্ন আর্কাইভ | অনুশীলন" };
}

async function Detail({ slug }: { slug: string }) {
  const user = await getCurrentUser();
  const paper = await getPaperBySlug(slug, user?.id ?? null);
  if (!paper) notFound();
  return <PaperDetail paper={paper} signedIn={user !== null} />;
}

export default async function PaperDetailPage(props: PageProps<"/papers/[slug]">) {
  const { slug } = await props.params;
  return (
    <Suspense fallback={null}>
      <Detail slug={slug} />
    </Suspense>
  );
}
