// Tiny storage layer. With SUPABASE_URL + SUPABASE_SECRET_KEY set it uses Supabase; otherwise local JSON files (for laptop use).
import { promises as fs } from "fs";
import path from "path";
const URL_ = process.env.SUPABASE_URL;
const KEY = process.env.SUPABASE_SECRET_KEY;
const headers = () => ({ apikey: KEY as string, ...(KEY?.startsWith("eyJ") ? { Authorization: `Bearer ${KEY}` } : {}), "Content-Type": "application/json" });
export async function kvSet(key: string, value: unknown) {
  if (URL_ && KEY) {
    const r = await fetch(`${URL_}/rest/v1/kv`, { method: "POST", headers: { ...headers(), Prefer: "resolution=merge-duplicates" }, body: JSON.stringify({ key, value }), cache: "no-store" });
    if (!r.ok) throw new Error("database write failed: " + r.status);
    return;
  }
  const f = path.join(process.cwd(), "data", key + ".json");
  await fs.mkdir(path.dirname(f), { recursive: true });
  await fs.writeFile(f, JSON.stringify(value, null, 2));
}
export async function kvGet<T>(key: string, seed: T): Promise<T> {
  if (URL_ && KEY) {
    const r = await fetch(`${URL_}/rest/v1/kv?key=eq.${encodeURIComponent(key)}&select=value`, { headers: headers(), cache: "no-store" });
    if (!r.ok) throw new Error("database read failed: " + r.status);
    const j = await r.json();
    if (j.length) return j[0].value as T;
    await kvSet(key, seed); return seed;
  }
  try { return JSON.parse(await fs.readFile(path.join(process.cwd(), "data", key + ".json"), "utf8")); } catch { await kvSet(key, seed); return seed; }
}
