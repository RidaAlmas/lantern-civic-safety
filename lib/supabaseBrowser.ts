import { createClient } from "@supabase/supabase-js";
// Browser-side Supabase client. It uses the PUBLISHABLE key, which is designed to be public.
// Never put the secret key in any NEXT_PUBLIC_ variable.
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
export const supabase = url && key ? createClient(url, key) : null; // null = sign-in not configured, app still works

// fetch() that attaches the signed-in user's token, so the server knows who is calling.
export async function authFetch(url: string, init: RequestInit = {}) {
  const headers: Record<string, string> = { "Content-Type": "application/json", ...((init.headers as Record<string, string>) ?? {}) };
  if (supabase) {
    const { data } = await supabase.auth.getSession();
    if (data.session) headers.Authorization = `Bearer ${data.session.access_token}`;
  }
  return fetch(url, { ...init, headers });
}
