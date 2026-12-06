"use client";

import { legalText } from "./_copy/legal-text";
import { useCopy } from "./_components/site-shell";
import "./study.css";

export default function LegalScreen({ page }: { page: "privacy" | "terms" }) {
  const { language } = useCopy();
  const doc = legalText[language][page];
  return (
    <main className="frame legal-main">
      <div className="legal-doc">
        <h1>{doc.title}</h1>
        <p className="legal-updated">{doc.updated}</p>
        <p className="legal-intro">{doc.intro}</p>
        {doc.sections.map((section) => (
          <section key={section.heading}>
            <h2>{section.heading}</h2>
            {section.paragraphs.map((paragraph, index) => (
              <p key={index}>{paragraph}</p>
            ))}
          </section>
        ))}
      </div>
    </main>
  );
}
