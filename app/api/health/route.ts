import { NextResponse } from "next/server";
export const dynamic = "force-dynamic";
// Temporary diagnostic. Never returns the key. Delete this file once the site works.
export async function GET() {
  const url = process.env.SUPABASE_URL ?? "";
  const key = process.env.SUPABASE_SECRET_KEY ?? "";
  const out: Record<string, unknown> = {
    hasUrl: !!url, hasKey: !!key,
    urlLooksRight: /^https:\/\/[a-z0-9]+\.supabase\.co$/.test(url),
    urlEnd: url.slice(-12),
    keyKind: key.startsWith("sb_secret_") ? "secret (good)" : key.startsWith("sb_publishable_") ? "publishable (wrong key)" : key.startsWith("eyJ") ? "legacy jwt (check it is service_role, not anon)" : key ? "unknown format" : "missing",
  };
  if (url && key) {
    try {
      const r = await fetch(`${url}/rest/v1/kv?select=key&limit=5`, { headers: { apikey: key, ...(key.startsWith("eyJ") ? { Authorization: `Bearer ${key}` } : {}) }, cache: "no-store" });
      out.supabaseStatus = r.status;
      out.supabaseReply = (await r.text()).slice(0, 300);
    } catch (e) { out.fetchError = String(e).slice(0, 200); }
  }
  return NextResponse.json(out);
}
