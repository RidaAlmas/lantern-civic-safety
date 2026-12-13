"use client";
import { useEffect, useState } from "react";
type T = (k: string, v?: Record<string, string | number>) => string;
type C = { name: string; phone: string };
type Trip = { dest: string; eta: number; loc: string };
const norm = (p: string) => { const d = p.replace(/\D/g, ""); return d.length === 10 ? "91" + d : d; };
const smsLink = (c: C, body: string) => `sms:+${norm(c.phone)}?body=${encodeURIComponent(body)}`;
const waLink = (c: C | null, body: string) => `https://wa.me/${c ? norm(c.phone) : ""}?text=${encodeURIComponent(body)}`;
const inp = { width: "100%", padding: 12, borderRadius: 12, border: "1px solid var(--line)", background: "var(--bg)", color: "var(--ink)", font: "16px system-ui" } as const;
const read = <X,>(k: string, d: X): X => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch { return d; } };
const write = (k: string, v: unknown) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };

// Everything here stays on the phone. Nothing is sent to a server: the user sends the message from their own SMS/WhatsApp.
export default function SafetyTools({ t }: { t: T }) {
  const [contacts, setContacts] = useState<C[]>([]);
  const [trip, setTrip] = useState<Trip | null>(null);
  const [done, setDone] = useState(false);
  const [now, setNow] = useState(Date.now());
  const [nm, setNm] = useState(""); const [ph, setPh] = useState("");
  const [dest, setDest] = useState(""); const [mins, setMins] = useState(20);
  const [busy, setBusy] = useState(false); const [noLoc, setNoLoc] = useState(false);
  useEffect(() => { setContacts(read("lantern_contacts", [])); setTrip(read("lantern_trip", null)); const i = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(i); }, []);
  const addC = () => { if (!nm.trim() || ph.replace(/\D/g, "").length < 10 || contacts.length >= 5) return; const n = [...contacts, { name: nm.trim().slice(0, 30), phone: ph.trim() }]; setContacts(n); write("lantern_contacts", n); setNm(""); setPh(""); };
  const rmC = (i: number) => { const n = contacts.filter((_, j) => j !== i); setContacts(n); write("lantern_contacts", n); };
  const start = () => {
    setBusy(true); setNoLoc(false);
    const go = (loc: string) => { const tr = { dest: dest.trim().slice(0, 60), eta: Date.now() + mins * 60000, loc }; setTrip(tr); write("lantern_trip", tr); setDone(false); setBusy(false); };
    if (!navigator.geolocation) { setNoLoc(true); return go(""); }
    navigator.geolocation.getCurrentPosition((p) => go(`https://maps.google.com/?q=${p.coords.latitude},${p.coords.longitude}`), () => { setNoLoc(true); go(""); }, { timeout: 8000 });
  };
  const arrive = () => { setTrip(null); write("lantern_trip", null); setDone(true); };
  const time = (ms: number) => new Date(ms).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  const overdue = trip && now > trip.eta;
  const msg = trip ? `I'm travelling to ${trip.dest}. I expect to arrive by ${time(trip.eta)}.${trip.loc ? " My location: " + trip.loc : ""} (Sent from Lantern)` : "";
  const checkMsg = trip ? `I haven't confirmed my arrival at ${trip.dest}. Please check on me. (Sent from Lantern)` : "";
  const okMsg = "I've arrived safely. (Sent from Lantern)";
  const links = (body: string) => (<div style={{ display: "flex", flexDirection: "column", gap: 8, marginTop: 8 }}>
    {contacts.map((c, i) => <div key={i} style={{ display: "flex", gap: 8 }}><a className="btn" style={{ flex: 1, textAlign: "center", lineHeight: "44px", textDecoration: "none", minHeight: 44 }} href={smsLink(c, body)}>SMS {c.name}</a>
      <a className="btn" style={{ flex: 1, textAlign: "center", lineHeight: "44px", textDecoration: "none", minHeight: 44, background: "var(--card)", border: "1px solid var(--accT)", color: "var(--accT)" }} href={waLink(c, body)} target="_blank" rel="noreferrer">WhatsApp</a></div>)}
    {contacts.length === 0 && <a className="btn" style={{ textAlign: "center", lineHeight: "48px", textDecoration: "none" }} href={waLink(null, body)} target="_blank" rel="noreferrer">WhatsApp</a>}</div>);
  return (<>
    <div className="card"><b>{t("contactsT")}</b><p>{t("contactNote")}</p>
      {contacts.map((c, i) => <div key={i} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 8 }}><span>{c.name}, {c.phone}</span><button className="ghost" style={{ minHeight: 36, padding: "0 12px" }} onClick={() => rmC(i)} aria-label={"Remove " + c.name}>✕</button></div>)}
      {contacts.length < 5 && <div style={{ display: "flex", flexDirection: "column", gap: 8, marginTop: 12 }}>
        <label htmlFor="cn"><b>{t("name")}</b></label><input id="cn" value={nm} onChange={(e) => setNm(e.target.value)} style={inp} />
        <label htmlFor="cp"><b>{t("phone")}</b></label><input id="cp" inputMode="tel" value={ph} onChange={(e) => setPh(e.target.value)} style={inp} />
        <button className="ghost" disabled={!nm.trim() || ph.replace(/\D/g, "").length < 10} onClick={addC}>{t("addC")}</button></div>}</div>
    <div className="card"><b>{t("tripT")}</b><p>{t("tripNote")}</p>
      {!trip ? (<div style={{ display: "flex", flexDirection: "column", gap: 8, marginTop: 12 }}>
        <label htmlFor="td"><b>{t("dest")}</b></label><input id="td" value={dest} onChange={(e) => setDest(e.target.value)} style={inp} />
        <label htmlFor="tm"><b>{t("mins")}</b></label><select id="tm" value={mins} onChange={(e) => setMins(Number(e.target.value))}>{[10, 20, 30, 45, 60, 90].map((m) => <option key={m} value={m}>{m} min</option>)}</select>
        <button disabled={busy || dest.trim().length < 2} onClick={start}>{busy ? "…" : t("startTrip")}</button>
        {done && <><p role="status">Tell your contacts you’re safe:</p>{links(okMsg)}</>}</div>) : (<div style={{ marginTop: 12 }}>
        <p><b>{trip.dest}</b>, expected by {time(trip.eta)}{overdue ? "" : ` (${Math.max(0, Math.ceil((trip.eta - now) / 60000))} min left)`}</p>
        {noLoc && <p>Location wasn’t available, so the message has no map link.</p>}
        {overdue && <div role="alert" className="card" style={{ borderColor: "var(--red)", marginTop: 8 }}><b>Are you okay?</b><p>Your expected arrival time has passed.</p>{links(checkMsg)}</div>}
        <p style={{ marginTop: 8 }}>Send your trip details:</p>{links(msg)}
        <button style={{ width: "100%", marginTop: 12 }} onClick={arrive}>{t("arrived")}</button></div>)}</div>
  </>);
}
