// Rule-based classifier, version 2. It is a port of classifier/classifier.py (all three switches ON).
// Keep the two files in step: classifier/parity.mjs checks that they give the same answers.
// Swap this for an LLM call later; keep the same Ticket shape so nothing else changes.
export type Gap = "lighting_gap" | "surveillance_gap" | "bystander_vacuum";
export type Ticket = {
  gaps: Gap[];
  fix: "install_streetlight" | "deploy_patrol_cctv" | "mobilize_bystander_allies";
  severity: number; // 0..1
  urgency: "low" | "medium" | "critical";
  summary: string;
};

// STRONG words signal a problem on their own. WEAK words only count together with a problem cue (CUE below).
const STRONG: Record<Gap, string[]> = {
  lighting_gap: ["dark", "andhera", "andhra", "అంధకారం", "చీకటి", "अंधेरा", "cheekati"],
  surveillance_gap: ["follow", "stalk", "harass", "comment", "ghoor", "tease", "chedd", "వేధ", "छेड़", "घूर",
    "stare", "staring", "remark", "peecha", "tang kar", "chhed", "vedhi"],
  bystander_vacuum: ["empty", "deserted", "isolated", "no one", "sunsaan", "evvaru leru", "ఎవరూ లేరు", "सुनसान", "koi nahi",
    "nobody", "koi bhi nahi", "log bhi nahi", "kanapad"],
};
const WEAK: Record<Gap, string[]> = {
  lighting_gap: ["light", "streetlight", "bulb", "लाइट", "lit", "roshni"],
  surveillance_gap: ["cctv", "police", "camera"],
  bystander_vacuum: [],
};
const WHOLE_WORD = new Set(["lit"]); // must match as a whole word, not inside 'little'
const CUE = /(?<![a-z])(no|not|nahi|nahin|never|broken|fuse\w*|kharab|bad\w*|levu|ledu|cheyyatledu|poyindi|without|missing)(?![a-z])|n't/;
const SOCIAL = ["post", "video", "subscribe", "share", "page", "updates", "channel", "followers", "instagram", "youtube"]; // 'comment' and 'follow' mean social media here
const VETO = ["dark chocolate", "dark mode", "dark theme"]; // hand-made exceptions: this list will never be complete
const GAPS: Gap[] = ["lighting_gap", "surveillance_gap", "bystander_vacuum"];

// English words must start at the start of a word, so 'delight' does not match 'light'.
function found(text: string, word: string): boolean {
  if (!/^[\x00-\x7f]*$/.test(word)) return text.includes(word);
  const escaped = word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp("(?<![a-z])" + escaped + (WHOLE_WORD.has(word) ? "(?![a-z])" : "")).test(text);
}

export function detectGaps(input: string): Gap[] {
  let t = input.toLowerCase();
  for (const phrase of VETO) t = t.split(phrase).join(" ");
  const social = SOCIAL.some((w) => t.includes(w));
  const cue = CUE.test(t);
  return GAPS.filter((gap) => {
    const hit = STRONG[gap].some((w) => !(social && (w === "comment" || w === "follow")) && found(t, w));
    return hit || (cue && WEAK[gap].some((w) => found(t, w)));
  });
}

export function classify(text: string): Ticket | null {
  const t = text.toLowerCase();
  const gaps = detectGaps(text);
  if (!gaps.length) return null; // not a safety report
  const fix = gaps.includes("lighting_gap") ? "install_streetlight" : gaps.includes("surveillance_gap") ? "deploy_patrol_cctv" : "mobilize_bystander_allies";
  const severity = Math.min(1, 0.3 + 0.25 * gaps.length + (/(week|days|hafta|night|raat)/.test(t) ? 0.15 : 0));
  const label = { lighting_gap: "lighting problem", surveillance_gap: "harassment or no security", bystander_vacuum: "isolated stretch" };
  return {
    gaps, fix, severity: Math.round(severity * 100) / 100,
    urgency: severity > 0.75 ? "critical" : severity > 0.5 ? "medium" : "low",
    summary: "Reported: " + gaps.map((g) => label[g]).join(", ") + ".",
  };
}

// User-chosen incident type, combined with keyword detection from the text.
export const KIND_RULES: Record<string, { gaps: Ticket["gaps"]; s: number }> = {
  harassment: { gaps: ["surveillance_gap"], s: 0.6 }, stalking: { gaps: ["surveillance_gap"], s: 0.8 }, groping: { gaps: ["surveillance_gap"], s: 0.9 },
  transport: { gaps: ["surveillance_gap", "bystander_vacuum"], s: 0.65 }, lighting: { gaps: ["lighting_gap"], s: 0.5 }, isolated: { gaps: ["bystander_vacuum"], s: 0.5 }, other: { gaps: ["surveillance_gap"], s: 0.4 },
};
export function combine(text: string, kind: string): Ticket | null {
  const base = text ? classify(text) : null; const k = KIND_RULES[kind];
  if (!base && !k) return null;
  const gaps = [...new Set([...(base?.gaps ?? []), ...(k?.gaps ?? [])])] as Ticket["gaps"];
  const severity = Math.max(base?.severity ?? 0, k?.s ?? 0);
  const fix = gaps.includes("lighting_gap") ? "install_streetlight" : gaps.includes("surveillance_gap") ? "deploy_patrol_cctv" : "mobilize_bystander_allies";
  return { gaps, fix, severity, urgency: severity > 0.75 ? "critical" : severity > 0.5 ? "medium" : "low", summary: "Reported: " + gaps.join(", ") + "." };
}
