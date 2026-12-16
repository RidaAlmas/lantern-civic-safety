"""Keyword classifier, version 2, with three switches. Turn each one on or off and re-run evaluate.py or ablate.py
to see what it does to the score. With all three False it behaves exactly like version 1 (lib/classify.ts).
Everything added here came from reading the DEV failures only. The test split must stay unseen until the end."""
import re

WORD_START = True   # match English words only at the START of a word, so 'delight' no longer matches 'light'
MORE_WORDS = True   # extra keywords taken from the dev failures
CONTEXT = True      # weak words need a problem cue; social-media and food uses are ignored

# STRONG words signal a problem on their own. WEAK words only count together with a problem cue (see CUE below).
STRONG = {
    "lighting_gap": ["dark", "andhera", "andhra", "అంధకారం", "చీకటి", "अंधेरा"],
    "surveillance_gap": ["follow", "stalk", "harass", "comment", "ghoor", "tease", "chedd", "వేధ", "छेड़", "घूर"],
    "bystander_vacuum": ["empty", "deserted", "isolated", "no one", "sunsaan", "evvaru leru", "ఎవరూ లేరు", "सुनसान", "koi nahi"],
}
WEAK = {
    "lighting_gap": ["light", "streetlight", "bulb", "लाइट"],
    "surveillance_gap": ["cctv", "police"],
    "bystander_vacuum": [],
}
EXTRA_STRONG = {
    "lighting_gap": ["cheekati"],
    "surveillance_gap": ["stare", "staring", "remark", "peecha", "tang kar", "chhed", "vedhi"],
    "bystander_vacuum": ["nobody", "koi bhi nahi", "log bhi nahi", "kanapad"],
}
EXTRA_WEAK = {
    "lighting_gap": ["lit", "roshni"],
    "surveillance_gap": ["camera"],
    "bystander_vacuum": [],
}
WHOLE_WORD = {"lit"}  # must match as a whole word, not inside 'little'

# A weak word like 'light' or 'police' only counts if the text also says something is wrong, absent or broken.
CUE = re.compile(r"(?<![a-z])(no|not|nahi|nahin|never|broken|fuse\w*|kharab|bad\w*|levu|ledu|cheyyatledu|poyindi|without|missing)(?![a-z])|n't")
SOCIAL = ["post", "video", "subscribe", "share", "page", "updates", "channel", "followers", "instagram", "youtube"]            # 'comment' and 'follow' mean social media here
VETO = ["dark chocolate", "dark mode", "dark theme"]        # hand-made exceptions: this list will never be complete


def found(text: str, word: str) -> bool:
    if not WORD_START or not word.isascii():
        return word in text
    pattern = r"(?<![a-z])" + re.escape(word) + (r"(?![a-z])" if word in WHOLE_WORD else "")
    return re.search(pattern, text) is not None


def predict(text: str) -> set:
    """Return the set of gap types found in the text (empty set = not a safety report)."""
    t = text.lower()
    if CONTEXT:
        for phrase in VETO:
            t = t.replace(phrase, " ")
    social = CONTEXT and any(w in t for w in SOCIAL)
    cue = bool(CUE.search(t)) if CONTEXT else True
    out = set()
    for gap in STRONG:
        strong = STRONG[gap] + (EXTRA_STRONG[gap] if MORE_WORDS else [])
        weak = WEAK[gap] + (EXTRA_WEAK[gap] if MORE_WORDS else [])
        hit = any(found(t, w) for w in strong if not (social and w in ("comment", "follow")))
        if not hit and cue:
            hit = any(found(t, w) for w in weak)
        if hit:
            out.add(gap)
    return out
