"use client";
import { useEffect, useState } from "react";
import { authFetch } from "@/lib/supabaseBrowser";
type Item = { id: string; createdAt: string; text: string; kind: string | null; role: string; gaps: string[]; severity: number; area: string };

// Admin-only screen. The server refuses everyone else, so hiding the tab is a convenience, not the protection.
export default function ReviewQueue() {
  const [items, setItems] = useState<Item[]>([]);
  const [msg, setMsg] = useState("");
  const load = async () => {
    const r = await authFetch("/api/admin/queue");
    if (r.ok) { setItems(await r.json()); setMsg(""); } else setMsg("Could not load the queue.");
  };
  useEffect(() => { load(); }, []);
  const decide = async (id: string, decision: "approved" | "rejected") => {
    await authFetch("/api/admin/review", { method: "POST", body: JSON.stringify({ id, decision }) });
    load();
  };
  return (<>
    <h1>Review</h1>
    <p>Reports held for a quick check. Only admins see this screen and the full text.</p>
    {msg && <div className="card" role="alert">{msg}</div>}
    {!msg && items.length === 0 && <p>Nothing waiting.</p>}
    {items.map((i) => (
      <div className="card" key={i.id}>
        <b>{i.area}</b>
        <p>{i.text || "(no text)"}</p>
        <p>Looks like: {i.gaps.join(", ")}. Severity {i.severity}. {i.role}.</p>
        <div style={{ display: "flex", gap: 8, marginTop: 10 }}>
          <button style={{ flex: 1 }} onClick={() => decide(i.id, "approved")}>Approve</button>
          <button className="ghost" style={{ flex: 1 }} onClick={() => decide(i.id, "rejected")}>Reject</button>
        </div>
      </div>
    ))}
  </>);
}
