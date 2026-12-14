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
