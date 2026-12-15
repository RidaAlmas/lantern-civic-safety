"""Baseline classifier: an exact Python copy of the keyword rules in lib/classify.ts (version 1).
Tune the rules here against the DEV split, then copy the final rules back to lib/classify.ts."""

RULES = {
    "lighting_gap": ["light", "dark", "andhera", "andhra", "streetlight", "bulb", "అంధకారం", "చీకటి", "अंधेरा", "लाइट"],
    "surveillance_gap": ["follow", "stalk", "harass", "comment", "ghoor", "tease", "cctv", "police", "chedd", "వేధ", "छेड़", "घूर"],
    "bystander_vacuum": ["empty", "deserted", "isolated", "no one", "sunsaan", "evvaru leru", "ఎవరూ లేరు", "सुनसान", "koi nahi"],
}

def predict(text: str) -> set:
    """Return the set of gap types found in the text (empty set = not a safety report)."""
    t = text.lower()
    return {gap for gap, words in RULES.items() if any(w in t for w in words)}
