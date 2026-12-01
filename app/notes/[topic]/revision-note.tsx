"use client";

import Link from "next/link";
import { notes } from "@/content/revision-notes";
import { useCopy } from "../../site-shell";
import "../../library.css";

export default function RevisionNote({ topic, title }: { topic: keyof typeof notes; title: { bn: string; en: string } }) {
  const { home, language } = useCopy();
  const note = notes[topic][language];
  return <main className="frame note-main">
    <Link className="text-link" href="/#library">← {home.library}</Link>
    <article className="note-paper">
      <header><p>{home.notes}</p><h1>{title[language]}</h1></header>
      <p>{note.rule}</p>
      <p className="note-formula">{note.formula}</p>
      <h2>{home.workedExample}</h2>
      <p><strong>{note.example}</strong></p><p>{note.calculation}</p><p>{note.tip}</p>
      <footer className="hero-actions">
        <Link className="button primary" href={"/practice/" + topic}>{home.startSet} →</Link>
        <button type="button" className="button outline" onClick={() => window.print()}>{home.print}</button>
      </footer>
    </article>
  </main>;
}
