// Rule-based classifier (no API needed). Swap classify() for an LLM call later;
// keep the same Ticket shape so nothing else changes.
export type Ticket = {
  gaps: ("lighting_gap" | "surveillance_gap" | "bystander_vacuum")[];
  fix: "install_streetlight" | "deploy_patrol_cctv" | "mobilize_bystander_allies";
  severity: number; // 0..1
  urgency: "low" | "medium" | "critical";
  summary: string;
};
const RULES = {
  lighting_gap: ["light", "dark", "andhera", "andhra", "streetlight", "bulb", "అంధకారం", "చీకటి", "अंधेरा", "लाइट"],
  surveillance_gap: ["follow", "stalk", "harass", "comment", "ghoor", "tease", "cctv", "police", "chedd", "వేధ", "छेड़", "घूर"],
  bystander_vacuum: ["empty", "deserted", "isolated", "no one", "sunsaan", "evvaru leru", "ఎవరూ లేరు", "सुनसान", "koi nahi"],
} as const;
export function classify(text: string): Ticket | null {
  const t = text.toLowerCase();
  const gaps = (Object.keys(RULES) as (keyof typeof RULES)[]).filter((g) => RULES[g].some((k) => t.includes(k)));
  if (!gaps.length) return null; // not a safety report
  const fix = gaps.includes("lighting_gap") ? "install_streetlight" : gaps.includes("surveillance_gap") ? "deploy_patrol_cctv" : "mobilize_bystander_allies";
  const severity = Math.min(1, 0.3 + 0.25 * gaps.length + (/(week|days|hafta|night|raat)/.test(t) ? 0.15 : 0));
  const label = { lighting_gap: "lighting problem", surveillance_gap: "harassment or no security", bystander_vacuum: "isolated stretch" };
  return { gaps, fix, severity: Math.round(severity * 100) / 100, urgency: severity > 0.75 ? "critical" : severity > 0.5 ? "medium" : "low",
    summary: "Reported: " + gaps.map((g) => label[g]).join(", ") + "." };
}
