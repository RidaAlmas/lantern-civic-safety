import { createHash } from "node:crypto";
// Server-only helpers. The secret key never reaches the browser.
const URL_ = process.env.SUPABASE_URL;
const SECRET = process.env.SUPABASE_SECRET_KEY;
const PUBLISHABLE = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

const headers = (extra: Record<string, string> = {}) => ({
  apikey: SECRET as string,
  ...(SECRET?.startsWith("eyJ") ? { Authorization: `Bearer ${SECRET}` } : {}), // legacy JWT keys need this header too
  "Content-Type": "application/json",
  ...extra,
});

// Call the database through Supabase's REST interface (PostgREST).
export async function db<T = any>(path: string, init: { method?: string; body?: string; headers?: Record<string, string> } = {}): Promise<T> {
  if (!URL_ || !SECRET) throw new Error("Supabase is not configured (SUPABASE_URL / SUPABASE_SECRET_KEY)");
  const r = await fetch(`${URL_}/rest/v1/${path}`, { method: init.method, body: init.body, headers: headers(init.headers), cache: "no-store" });
  if (!r.ok) throw new Error(`database error ${r.status}: ${(await r.text()).slice(0, 200)}`);
  const text = await r.text();
  return (text ? JSON.parse(text) : null) as T;
}

// Run one of the SQL functions from 001_schema.sql (the voting rules live there).
export const rpc = <T = any>(name: string, args: object) => db<T>(`rpc/${name}`, { method: "POST", body: JSON.stringify(args) });

// Who is calling? Ask Supabase to check the sign-in token the browser sent. Returns null if signed out or invalid.
export async function getUser(req: Request): Promise<{ id: string; email?: string } | null> {
  const auth = req.headers.get("authorization") ?? "";
  if (!auth.toLowerCase().startsWith("bearer ") || !URL_ || !PUBLISHABLE) return null;
  const r = await fetch(`${URL_}/auth/v1/user`, { headers: { apikey: PUBLISHABLE, Authorization: auth }, cache: "no-store" });
  if (!r.ok) return null;
  const u = await r.json();
  return u?.id ? { id: u.id, email: u.email } : null;
}

export const isDemo = () => process.env.ALLOW_DEMO_ADMIN === "true";

// Is this signed-in user an admin? (rows in user_roles are created by hand, see supabase/002_moderation.sql)
export async function isAdmin(userId: string): Promise<boolean> {
  const rows = await db<any[]>(`user_roles?user_id=eq.${encodeURIComponent(userId)}&role=eq.admin&select=user_id`);
  return rows.length > 0;
}

// Rate limiting. The key is a hash of the caller's IP (the raw IP is never stored) plus what they are doing.
export function ipKey(req: Request, action: string): string {
  const ip = (req.headers.get("x-forwarded-for") ?? "unknown").split(",")[0].trim();
  return action + ":" + createHash("sha256").update(ip).digest("hex").slice(0, 32);
}
// true = allowed, false = too many requests in the window
export const allow = (key: string, limit: number, windowSeconds: number) =>
  rpc<boolean>("rate_check", { p_key: key, p_limit: limit, p_window: windowSeconds });
