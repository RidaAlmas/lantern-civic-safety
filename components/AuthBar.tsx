"use client";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabaseBrowser";

// Sign in is only needed to vote or confirm. Reporting stays possible without an account.
export default function AuthBar() {
  const [email, setEmail] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    if (!supabase) { setReady(true); return; }
    supabase.auth.getSession().then(({ data }) => { setEmail(data.session?.user.email ?? null); setReady(true); });
    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => setEmail(session?.user.email ?? null));
    return () => sub.subscription.unsubscribe();
  }, []);
  if (!supabase || !ready) return null;
  const signIn = () => supabase!.auth.signInWithOAuth({ provider: "google", options: { redirectTo: window.location.origin } });
  const signOut = () => supabase!.auth.signOut();
  return (
    <>
    <div className="card" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, padding: 12 }}>
      {email ? (<>
        <span style={{ fontSize: 14, overflowWrap: "anywhere" }}>Signed in as {email}</span>
        <button className="ghost" style={{ minHeight: 36, padding: "0 12px", whiteSpace: "nowrap" }} onClick={signOut}>Sign out</button>
      </>) : (<>
        <span style={{ fontSize: 14 }}>Sign in to confirm problems and vote on fixes. You can still report without an account.</span>
        <button style={{ minHeight: 40, padding: "0 14px", whiteSpace: "nowrap" }} onClick={signIn}>Sign in with Google</button>
      </>)}
    </div>
    <p style={{ fontSize: 13, margin: 0 }}><a href="/privacy" style={{ color: "var(--accT)" }}>Privacy</a></p>
    </>
  );
}
