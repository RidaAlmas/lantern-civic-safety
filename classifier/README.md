# Classifier evaluation

Measures how well the keyword classifier finds the right problem types in a report.

## Files
- `classifier.py`: Python copy of the rules in `lib/classify.ts` (baseline, version 1).
- `test_set.csv`: 81 short reports with hand-written labels. Columns: id, split (dev or test), language, text, gaps.
- `evaluate.py`: calculates precision, recall and F1 per gap type, exact-match accuracy, a breakdown by language, and lists every failure.

## Run (needs Python 3, nothing to install)
    cd classifier
    python evaluate.py --split dev

## Labelling rules (keep these when you add reports)
- `lighting_gap`: the report says lighting is missing, broken, weak, or the place is dark.
- `surveillance_gap`: harassment, following, staring or comments, or no police, patrol or camera presence.
- `bystander_vacuum`: the place is empty, deserted or isolated, with no people around.
- A report can have several gaps, written as `lighting_gap|bystander_vacuum`. Leave `gaps` empty if it is not a safety report, or if the text says everything is fine.

## How to tune without fooling yourself
1. Run `--split dev`. Read the failures. Change the rules in `classifier.py`. Run again.
2. Do not read the failures of the `test` split while tuning. It is your honesty check.
3. When you stop changing rules, run `--split test` once and report both numbers.
4. Copy the final rules into `lib/classify.ts`.

## Honest limits
- The first 81 reports were written as a draft, not collected from real users. The rules were written by the same project, so the scores are likely optimistic. Add your own examples, especially Telugu, ideally from people who did not write the rules.
- The Romanised Telugu examples need a native speaker to check the spelling and wording.
- 81 reports is small. Report the size next to every number.

## Results (measured)
Test set: 111 short reports. 51 "dev" (used to write the rules) and 60 "test" (not used to write the rules).
The 60 test reports were written by the project author and an AI assistant, so treat the numbers as optimistic.

Exact match = every problem type right. Rows are the three switches in `classifier.py`.

| WORD_START | MORE_WORDS | CONTEXT | Dev (51) | Test (60) | Test false alarms | Test missed |
|---|---|---|---|---|---|---|
| off | off | off (version 1) | 34 | 26 (43%) | 7 | 22 |
| off | on | off | 46 | 35 (58%) | 7 | 11 |
| on | off | off | 35 | 26 | 7 | 22 |
| on | on | off | 47 | 34 (57%) | 7 | 12 |
| off | off | on | 39 | 26 | 3 | 28 |
| off | on | on | 51 | 33 (55%) | 3 | 19 |
| on | on | on (version 2, used in the app) | 51 | 33 (55%) | 3 | 19 |

What this shows:
- Version 1 got 26 of 60 (43%) on the test set. Version 2 got 33 of 60 (55%). The tuning set looked perfect (51 of 51), which was overfitting.
- MORE_WORDS is the only switch that clearly helps. CONTEXT removes false alarms (7 down to 3) but misses more real reports (11 up to 19). WORD_START makes almost no difference.
- With 60 reports, one report is worth about 1.7 points. A difference of 2 reports (33 versus 35) is noise.
- Version 2 was chosen before seeing the test results. The test results were then read, so these 60 reports are now dev data. A fresh test set is needed for any further claims.
- Main weaknesses: vocabulary the rules do not know, negation ("no issues here"), words with other meanings ("comment", "follow"), spelling variants.

## Keeping the TypeScript in step
`lib/classify.ts` is a port of `classifier.py`. To check they agree:

    python dump_predictions.py
    node --experimental-strip-types parity.mjs

## After the first test results were read (December 2026)
Report #81 ("Please follow our page for updates.") was wrongly treated as stalking. I added social-media words (`page`, `updates`, `channel`, `followers`, `instagram`, `youtube`) to the rules and a unit test for it (`npm test`).
Dev stays 51/51. Test is now 34/60 (57%), up from 33/60. **This is not a clean test result any more**, because the fix was written after reading that failure. Treat all 111 reports as development data and collect a fresh test set before making new claims.

The bigger fix is in the app, not the keywords: reports that have only free text (no chosen type) are held for admin review before they appear on the map.
