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
