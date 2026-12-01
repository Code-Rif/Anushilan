# Practice content

The catalog includes nine versioned five-question sets. The mixed model test combines the three foundation sets below. Future content work can be assigned to Claude one file at a time. ChatGPT owns the shared catalog, application, and migrations.

| Topic | Source | Correct values in question order |
| --- | --- | --- |
| Percentages | `lib/quiz/percentages.ts` | 510 taka, 75%, 25%, 800 taka, 720 taka |
| Profit and loss | `content/profit-loss-v1.ts` | 90 taka, 70 taka, 20%, 15%, 1,200 taka |
| Simple interest | `content/simple-interest-v1.ts` | 600 taka, 5,800 taka, 3,000 taka, 6%, 240 taka |

## Sourced quantitative practice

Six additional sets adapt selected problems from the [GSM8K test split](https://github.com/openai/grade-school-math/blob/master/grade_school_math/data/test.jsonl). Each versioned file lists its one-based source record numbers in question order. Anushilan supplies the localized scenarios, translations, multiple-choice options and worked solutions. The upstream [MIT notice](../public/licenses/gsm8k.txt) ships with the app.

| Topic | Correct values in question order |
| --- | --- |
| Market bills | 640, 694, 2, 2430, 750 |
| Time and distance | 540, 45, 6, 25, 10 |
| Ratios and mixtures | 3, 260, 15, 54, 70 |
| Stock and distribution | 108, 20, 18, 7, 2 |
| Applied percentages | 70, 366, 60%, 125, 260 |
| Work and rates | 160, 4600, 575000, 8, 35 |

## Adding another topic

1. The content author creates a new versioned TypeScript file in this directory and exports `questions` using `as const satisfies QuestionSet`. Write five original prompts and worked solutions in Bangla and English. Give each question four distinct numeric options and a single correct index.
2. Review the arithmetic and units in both languages. Keep published files stable because saved attempts reference option positions.
3. ChatGPT registers the version in `lib/quiz/catalog.ts` and extends the database constraint with a migration. Test guest practice, signed-in submission, and reopening a result from the same set.
