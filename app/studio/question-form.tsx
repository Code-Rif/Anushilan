"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { saveQuestion, type QuestionInput } from "@/lib/study/staff-actions";
import type { StaffQuestion } from "@/lib/study/staff";
import "../study.css";

export default function QuestionForm({
  topics,
  existing,
  isAdmin,
}: {
  topics: { id: number; name: string }[];
  existing?: StaffQuestion;
  isAdmin: boolean;
}) {
  const router = useRouter();
  const [topicId, setTopicId] = useState<number>(existing?.topicId ?? topics[0]?.id ?? 0);
  const [question, setQuestion] = useState(existing?.question ?? "");
  const [options, setOptions] = useState<string[]>(
    existing ? [...existing.options].slice(0, 5) : ["", "", "", ""],
  );
  const [correctIndex, setCorrectIndex] = useState(existing?.correctIndex ?? 0);
  const [explanation, setExplanation] = useState(existing?.explanation ?? "");
  const [imageUrl, setImageUrl] = useState(existing?.imageUrl ?? "");
  const [optionsAreImages, setOptionsAreImages] = useState(existing?.optionsAreImages ?? false);
  const [source, setSource] = useState<"coaching" | "ai">(
    existing?.source === "ai" ? "ai" : "coaching",
  );
  const [state, setState] = useState<"idle" | "busy" | "error">("idle");

  async function submit(intent: QuestionInput["intent"]) {
    // A 5th option slot left empty means a 4-option question.
    const finalOptions =
      options.length === 5 && options[4].trim() === "" ? options.slice(0, 4) : options;
    if (correctIndex >= finalOptions.length) {
      setState("error");
      return;
    }
    setState("busy");
    const result = await saveQuestion({
      id: existing?.id,
      topicId,
      question,
      options: finalOptions,
      correctIndex,
      explanation,
      imageUrl,
      optionsAreImages,
      source,
      intent,
    });
    if (result.ok) {
      router.push("/studio");
      router.refresh();
    } else {
      setState("error");
    }
  }

  return (
    <form
      className="q-form"
      onSubmit={(event) => event.preventDefault()}
    >
      <label>
        টপিক
        <select value={topicId} onChange={(e) => setTopicId(Number(e.target.value))}>
          {topics.map((topic) => (
            <option key={topic.id} value={topic.id}>
              {topic.name}
            </option>
          ))}
        </select>
      </label>
      <label>
        প্রশ্ন
        <textarea rows={3} value={question} onChange={(e) => setQuestion(e.target.value)} required />
      </label>
      <fieldset className="q-options">
        <legend>অপশনসমূহ — সঠিক উত্তরের পাশের গোলটি বেছে নাও</legend>
        {options.map((option, i) => (
          <label key={i} className="q-option">
            <input
              type="radio"
              name="correct"
              checked={correctIndex === i}
              onChange={() => setCorrectIndex(i)}
              aria-label={`অপশন ${i + 1} সঠিক উত্তর`}
            />
            <input
              type="text"
              value={option}
              onChange={(e) => {
                const next = [...options];
                next[i] = e.target.value;
                setOptions(next);
              }}
              placeholder={`অপশন ${i + 1}`}
              required
            />
          </label>
        ))}
        {options.length === 4 ? (
          <button
            type="button"
            className="button outline"
            onClick={() => setOptions([...options, ""])}
          >
            + পঞ্চম অপশন যোগ করো (IBA-ধাঁচের প্রশ্নের জন্য)
          </button>
        ) : (
          <button
            type="button"
            className="button outline"
            onClick={() => {
              setOptions(options.slice(0, 4));
              if (correctIndex === 4) setCorrectIndex(0);
            }}
          >
            পঞ্চম অপশন সরিয়ে দাও
          </button>
        )}
      </fieldset>
      <label>
        ব্যাখ্যা (কেন এই উত্তরটি সঠিক)
        <textarea rows={2} value={explanation} onChange={(e) => setExplanation(e.target.value)} />
      </label>
      <label>
        ছবির URL (প্রশ্নের চিত্র থাকলে)
        <input
          type="text"
          value={imageUrl}
          onChange={(e) => setImageUrl(e.target.value)}
          placeholder="https://…"
        />
      </label>
      <label className="q-check">
        <input
          type="checkbox"
          checked={optionsAreImages}
          onChange={(e) => setOptionsAreImages(e.target.checked)}
        />
        অপশনগুলো ছবি — প্রতিটি অপশনের ঘরে ছবির URL লিখতে হবে
      </label>
      <label>
        উৎস
        <select value={source} onChange={(e) => setSource(e.target.value as "coaching" | "ai")}>
          <option value="coaching">কোচিং / বই</option>
          <option value="ai">AI দিয়ে তৈরি</option>
        </select>
      </label>
      {state === "error" && (
        <p className="notice" role="alert">
          সংরক্ষণ করা যায়নি — সব ঘর পূরণ হয়েছে কিনা দেখে আবার চেষ্টা করো।
        </p>
      )}
      <div className="approval-actions">
        <button
          type="button"
          className="button outline"
          disabled={state === "busy"}
          onClick={() => submit("draft")}
        >
          খসড়া সংরক্ষণ
        </button>
        <button
          type="button"
          className="button cta-primary"
          disabled={state === "busy"}
          onClick={() => submit(isAdmin ? "approved" : "pending")}
        >
          {isAdmin ? "সরাসরি প্রকাশ করো" : "অনুমোদনের জন্য পাঠাও"}
        </button>
      </div>
    </form>
  );
}
