import { promises as fs } from "fs";
import path from "path";
import { Ticket } from "./classify";
import { kvGet, kvSet } from "./kv";
export type Report = { id: string; area: string; ward: string; text: string; anonymous: boolean; createdAt: string; confirmations: number; status: "open" | "claimed_fixed" | "closed"; kind?: string; role?: string; yes?: number; no?: number; reopened?: number; closedAt?: string; ticket: Ticket };
export const AREAS: Record<string, { ward: string; lat: number; lng: number }> = { // placeholder coordinates near VNR VJIET: replace with real spots
  "Market back lane": { ward: "Ward A", lat: 17.5376, lng: 78.3846 }, "Bus stop": { ward: "Ward B", lat: 17.5412, lng: 78.388 }, "College gate": { ward: "Ward C", lat: 17.5395, lng: 78.382 },
};
const FILE = path.join(process.cwd(), "data", "reports.json");
const ago = (d: number) => new Date(Date.now() - d * 864e5).toISOString();
const t = (g: Ticket["gaps"], fix: Ticket["fix"], s: number, summary: string): Ticket => ({ gaps: g, fix, severity: s, urgency: s > 0.75 ? "critical" : "medium", summary });
const SEED: Report[] = [ // sample data only
  { id: "s1", area: "Market back lane", ward: "Ward A", text: "Is gali mein light nahi hai", anonymous: true, createdAt: ago(12), confirmations: 7, status: "open", ticket: t(["lighting_gap"], "install_streetlight", 0.8, "Reported: lighting problem.") },
  { id: "s2", area: "Bus stop", ward: "Ward B", text: "Group of men staring and passing comments in the evening", anonymous: true, createdAt: ago(5), confirmations: 4, status: "open", ticket: t(["surveillance_gap"], "deploy_patrol_cctv", 0.55, "Reported: harassment or no security.") },
];
export async function load(): Promise<Report[]> { return kvGet("reports", SEED); }
export async function save(r: Report[]) { await kvSet("reports", r); }

export type Space = { id: string; name: string; kind: string; area: string; lat: number; lng: number; hours: string; womenFriendly?: boolean; status: "pending" | "listed" | "verified" };
export const KINDS = ["Shop", "Pharmacy", "Cafe", "Campus", "Other"];
const SFILE = path.join(process.cwd(), "data", "spaces.json");
const SEED_SPACES: Space[] = [ // sample data only
  { id: "p1", name: "Sample Pharmacy", kind: "Pharmacy", area: "Market back lane", lat: 17.5379, lng: 78.3849, hours: "Until 11 pm", status: "listed" },
  { id: "p2", name: "Sample Cafe", kind: "Cafe", area: "College gate", lat: 17.5397, lng: 78.3823, hours: "Until 10 pm", status: "listed" },
];
export async function loadSpaces(): Promise<Space[]> { return kvGet("spaces", SEED_SPACES); }
export async function saveSpaces(s: Space[]) { await kvSet("spaces", s); }
