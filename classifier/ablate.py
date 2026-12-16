"""Try every combination of the three switches in classifier.py and print one score per combination.
Usage: python ablate.py            (dev split, use this while tuning)
       python ablate.py --split test   (only at the very end)"""
import argparse, csv, itertools
import classifier

GAPS = ["lighting_gap", "surveillance_gap", "bystander_vacuum"]

def score(rows):
    exact = fp = fn = 0
    tp_total = fp_total = fn_total = 0
    for r in rows:
        truth = set(filter(None, r["gaps"].split("|"))); pred = classifier.predict(r["text"])
        exact += truth == pred
        tp_total += len(truth & pred); fp_total += len(pred - truth); fn_total += len(truth - pred)
        if not truth and pred: fp += 1       # false alarm: flagged something that is not a safety report
        if truth and not pred: fn += 1       # missed report
    f1 = 2 * tp_total / (2 * tp_total + fp_total + fn_total)
    return exact, f1, fp, fn

ap = argparse.ArgumentParser(); ap.add_argument("--split", default="dev", choices=["dev", "test", "all"])
split = ap.parse_args().split
with open("test_set.csv", encoding="utf-8", newline="") as f:
    rows = [r for r in csv.DictReader(f) if split == "all" or r["split"] == split]
print(f"\nSplit: {split}   Reports: {len(rows)}\n")
print(f"{'WORD_START':>10} {'MORE_WORDS':>10} {'CONTEXT':>8}   {'exact match':>12} {'micro-F1':>9} {'false alarms':>13} {'missed':>7}")
for ws, mw, cx in itertools.product([False, True], repeat=3):
    classifier.WORD_START, classifier.MORE_WORDS, classifier.CONTEXT = ws, mw, cx
    exact, f1, fp, fn = score(rows)
    print(f"{str(ws):>10} {str(mw):>10} {str(cx):>8}   {exact:>5}/{len(rows):<6} {f1:>9.2f} {fp:>13} {fn:>7}")
