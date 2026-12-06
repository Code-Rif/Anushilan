"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { enrollCourse } from "@/lib/study/actions";
import { useCopy } from "../../_components/site-shell";
import { coursesText } from "../../_copy/courses-text";

export default function EnrollButton({ slug }: { slug: string }) {
  const { language } = useCopy();
  const c = coursesText[language];
  const router = useRouter();
  const [state, setState] = useState<"idle" | "busy" | "done" | "error">("idle");

  if (state === "done") {
    return (
      <button type="button" className="button cta-primary" disabled>
        {c.enrolledBtn}
      </button>
    );
  }
  return (
    <span className="enroll-wrap">
      <button
        type="button"
        className="button cta-primary"
        disabled={state === "busy"}
        onClick={async () => {
          setState("busy");
          const result = await enrollCourse(slug);
          if (result.ok) {
            setState("done");
            router.refresh();
          } else {
            setState("error");
          }
        }}
      >
        {state === "busy" ? c.enrollingBtn : c.enroll}
      </button>
      {state === "error" && (
        <span className="notice" role="alert">
          {c.enrollError}
        </span>
      )}
    </span>
  );
}
