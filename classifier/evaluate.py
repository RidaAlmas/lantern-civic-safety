"""Measure the classifier against the labelled test set.
Usage:  python evaluate.py --split dev     (use this while tuning rules)
        python evaluate.py --split test    (use ONCE at the end, then stop tuning)
        python evaluate.py --split all
Pure Python, no installs needed."""
import argparse, csv
from collections import defaultdict
from classifier import predict

GAPS = ["lighting_gap", "surveillance_gap", "bystander_vacuum"]

def load(split):
    with open("test_set.csv", encoding="utf-8", newline="") as f:
        rows = list(csv.DictReader(f))
    return [r for r in rows if split == "all" or r["split"] == split]

def ratio(a, b):
    return f"{a / b:.2f}" if b else "n/a"

def f1(tp, fp, fn):
    return f"{2 * tp / (2 * tp + fp + fn):.2f}" if (2 * tp + fp + fn) else "n/a"

def main():
    ap = argparse.ArgumentParser(); ap.add_argument("--split", default="dev", choices=["dev", "test", "all"])
    split = ap.parse_args().split
    rows = load(split)
    c = {g: {"tp": 0, "fp": 0, "fn": 0} for g in GAPS}
    exact = 0; relevant = {"tp": 0, "fp": 0, "fn": 0, "tn": 0}
    by_lang = defaultdict(lambda: [0, 0]); fails = []
    for r in rows:
        truth = set(filter(None, r["gaps"].split("|"))); pred = predict(r["text"])
        for g in GAPS:
            c[g]["tp"] += g in truth and g in pred
            c[g]["fp"] += g not in truth and g in pred
            c[g]["fn"] += g in truth and g not in pred
        ok = truth == pred; exact += ok
        by_lang[r["language"]][0] += ok; by_lang[r["language"]][1] += 1
        key = ("tp" if pred else "fn") if truth else ("fp" if pred else "tn")
        relevant[key] += 1
        if not ok: fails.append((r["id"], r["language"], r["text"], sorted(truth), sorted(pred)))
    print(f"\nSplit: {split}   Reports: {len(rows)}\n")
    print(f"{'gap':18}{'precision':>10}{'recall':>8}{'F1':>6}")
    for g in GAPS:
        d = c[g]; print(f"{g:18}{ratio(d['tp'], d['tp'] + d['fp']):>10}{ratio(d['tp'], d['tp'] + d['fn']):>8}{f1(d['tp'], d['fp'], d['fn']):>6}")
    print(f"\nExact match (all gaps right): {exact}/{len(rows)} = {ratio(exact, len(rows))}")
    r = relevant
    print(f"Is it a safety report? precision {ratio(r['tp'], r['tp'] + r['fp'])}, recall {ratio(r['tp'], r['tp'] + r['fn'])}  (false alarms: {r['fp']}, missed: {r['fn']})")
    print("\nExact match by language:")
    for lang, (ok, n) in sorted(by_lang.items()): print(f"  {lang:14}{ok}/{n} = {ratio(ok, n)}")
    print(f"\nFailures ({len(fails)}):")
    for i, lang, text, truth, pred in fails: print(f"  #{i} [{lang}] {text}\n      expected {truth}  got {pred}")

if __name__ == "__main__":
    main()
