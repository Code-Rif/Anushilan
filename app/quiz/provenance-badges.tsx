"use client";

import { useMemo, useState } from "react";
import type { QuestionBadge } from "@/lib/study/provenance";
import { subjectName } from "@/lib/study/subjects";
import { useCopy } from "../site-shell";
import "../study.css";

// The provenance badge row (approved mockup, 2026-12-10): which real past
// papers this question appeared in, with a «🔥 N বার কমন» flame when it
// appeared in two or more. Rendered only for questions that HAVE a badge —
// the server helper leaves written questions out of the map entirely, so
// they stay badgeless. Shown everywhere a question card renders: during
// practice and timed paper attempts, on the results review, and in the
// Mistake Notebook.
export default function ProvenanceBadges({ badge }: { badge: QuestionBadge }) {
  const { language, t } = useCopy();
  const format = useMemo(
    () => new Intl.NumberFormat(language === "bn" ? "bn-BD" : "en"),
    [language],
  );
  const [expanded, setExpanded] = useState(false);
  const shown = expanded ? badge.papers : badge.papers.slice(0, 2);
  const extra = badge.papers.length - shown.length;
  return (
    <div className="prov-row">
      {badge.subjectSlug && (
        <span className="prov-pill prov-subject">{subjectName(badge.subjectSlug, language)}</span>
      )}
      {badge.topicName && <span className="prov-pill prov-topic">{badge.topicName}</span>}
      {badge.commonCount >= 2 && (
        <span className="prov-flame">
          <span aria-hidden="true">🔥</span> {format.format(badge.commonCount)} {t.timesCommon}
        </span>
      )}
      <span className="prov-label">{t.pastPapers}:</span>
      {shown.map((title) => (
        <span key={title} className="prov-pill prov-paper">
          {title}
        </span>
      ))}
      {extra > 0 && (
        <button type="button" className="prov-more" onClick={() => setExpanded(true)}>
          +{format.format(extra)} {t.morePapers}
        </button>
      )}
      {expanded && badge.papers.length > 2 && (
        <button type="button" className="prov-more" onClick={() => setExpanded(false)}>
          {t.showLessPapers}
        </button>
      )}
    </div>
  );
}
