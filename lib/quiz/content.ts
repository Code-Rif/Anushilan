type Translation = { readonly bn: string; readonly en: string };

type Question = {
  readonly prompt: Translation;
  readonly options: readonly [number, number, number, number];
  readonly unit: "taka" | "%" | "number";
  readonly correct: 0 | 1 | 2 | 3;
  readonly explanation: Translation;
};

export type QuestionSet = readonly [Question, Question, Question, Question, Question];
