"""Write what the Python classifier predicts for every report to python_predictions.json (used by parity.mjs)."""
import csv, json
from classifier import predict
EXTRA = ["", "light", "delight", "A LITTLE light problem", "No police here", "The police arrested a man", "dark mode is nice", "n't", "isn't lit", "chedkhani", "ఎవరూ లేరు ఇక్కడ", "अंधेरा है और सुनसान"]
with open("test_set.csv", encoding="utf-8", newline="") as f:
    texts = [r["text"] for r in csv.DictReader(f)]
out = {t: sorted(predict(t)) for t in texts + EXTRA}
json.dump(out, open("python_predictions.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
print(len(out), "predictions written")
