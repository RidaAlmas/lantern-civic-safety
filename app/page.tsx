"use client";
import { createContext, useContext, useEffect, useState } from "react";
import LiveMap from "@/components/LiveMap";
import { AREAS } from "@/lib/store-areas";
import { Lang, LANGS, tr } from "@/lib/i18n";

type R = { id: string; area: string; ward: string; text: string; createdAt: string; confirmations: number; status: string; yes?: number; no?: number; reopened?: number; ticket: { gaps?: string[]; fix: string; severity: number; urgency: string; summary: string } };
type S = { id: string; name: string; kind: string; area: string; lat: number; lng: number; hours: string; status: string };
const POS = AREAS;
const KINDS = ["Shop", "Pharmacy", "Cafe", "Campus", "Other"];
const days = (d: string) => Math.max(0, Math.floor((Date.now() - new Date(d).getTime()) / 864e5));
const TABS: [string, string][] = [["Map", "tabMap"], ["Safety", "tabSafety"], ["Report", "tabReport"], ["Step up", "tabStepUp"], ["Wards", "tabWards"]];
const GAPKEY: Record<string, string> = { lighting_gap: "gapLight", surveillance_gap: "gapSec", bystander_vacuum: "gapIso" };
type T = (k: string, v?: Record<string, string | number>) => string;
const Ctx = createContext<T>((k) => k);
const useT = () => useContext(Ctx);
const summary = (t: T, gaps: string[] = []) => t("reported") + " " + gaps.map((g) => t(GAPKEY[g] ?? "gapIso")).join(", ") + ".";

export default function App() {
  const [lang, setLang] = useState<Lang>("en");
  const [tab, setTab] = useState("Map");
  const [rs, setRs] = useState<R[]>([]);
  const [sp, setSp] = useState<S[]>([]);
  const t: T = (k, v) => tr(lang, k, v);
  const load = () => fetch("/api/reports").then((r) => r.json()).then(setRs);
  const loadSp = () => fetch("/api/spaces?all=1").then((r) => r.json()).then(setSp);
  useEffect(() => { load(); loadSp(); try { const l = localStorage.getItem("lang"); if (l === "te" || l === "hi" || l === "en") setLang(l); } catch {} }, []);
  const pick = (l: Lang) => { setLang(l); try { localStorage.setItem("lang", l); } catch {} };
  const act = async (b: object) => { await fetch("/api/reports", { method: "POST", body: JSON.stringify(b) }); load(); };
  const actSp = async (b: object) => { await fetch("/api/spaces", { method: "POST", body: JSON.stringify(b) }); loadSp(); };
  const pub = sp.filter((s) => s.status !== "pending");
  return (
    <Ctx.Provider value={t}>
      <main>
        <div role="group" aria-label="Language" style={{ display: "flex", gap: 8 }}>
          {LANGS.map((l) => <button key={l.id} className={l.id === lang ? "" : "ghost"} style={{ minHeight: 40, padding: "0 14px", borderRadius: 20, fontSize: 14 }} onClick={() => pick(l.id)}>{l.label}</button>)}
        </div>
        {tab === "Map" && <MapView rs={rs} spaces={pub} confirm={(id: string) => act({ confirm: id })} act={act} go={setTab} />}
        {tab === "Safety" && <Safety spaces={pub} add={actSp} />}
        {tab === "Report" && <Report done={load} />}
        {tab === "Step up" && <StepUp />}
        {tab === "Wards" && <Wards rs={rs} act={act} pending={sp.filter((s) => s.status === "pending")} verify={(id: string) => actSp({ verify: id })} />}
        <nav><div>{TABS.map(([id, k]) => <button key={id} className={id === tab ? "on" : ""} onClick={() => setTab(id)}>{t(k)}</button>)}</div></nav>
      </main>
    </Ctx.Provider>
  );
}

function MapView({ rs, spaces, confirm, act, go }: { rs: R[]; spaces: S[]; confirm: (id: string) => void; act: (b: object) => void; go: (t: string) => void }) {
  const t = useT();
  const [voted, setVoted] = useState<string[]>([]);
  useEffect(() => { try { setVoted(JSON.parse(localStorage.getItem("voted") || "[]")); } catch {} }, []);
  const vote = (id: string, works: boolean) => { act({ verify: id, works }); const n = [...voted, id]; setVoted(n); try { localStorage.setItem("voted", JSON.stringify(n)); } catch {} };
  const live = rs.filter((r) => r.status !== "closed");
  return (<>
    <h1>Lantern</h1><p>{t("tagline")}</p>
    <LiveMap rs={live} spaces={spaces} />
    {live.map((r) => (
      <div className="card" key={r.id}><b>{r.area}</b>
        {r.status === "open" ? (<>
          <p>{summary(t, r.ticket.gaps)} {t("openDays", { d: days(r.createdAt), n: r.confirmations })}{r.reopened ? t("reopened") : ""}</p>
          <button className="ghost" style={{ marginTop: 10, width: "100%" }} onClick={() => confirm(r.id)}>{t("seeToo")}</button></>) : (<>
          <p>{t("claimed", { y: r.yes ?? 0, n: r.no ?? 0 })}</p>
          {voted.includes(r.id) ? <p style={{ marginTop: 10 }}>{t("thanksVote")}</p> : (
            <div style={{ display: "flex", gap: 8, marginTop: 10 }}>
              <button style={{ flex: 1 }} onClick={() => vote(r.id, true)}>{t("works")}</button>
              <button className="ghost" style={{ flex: 1 }} onClick={() => vote(r.id, false)}>{t("broken")}</button></div>)}</>)}</div>))}
    <button onClick={() => go("Report")}>{t("reportBtn")}</button>
    <a className="sos" href="tel:112">{t("help112")}</a>
  </>);
}

function Report({ done }: { done: () => void }) {
  const t = useT();
  const [text, setText] = useState(""); const [area, setArea] = useState("Market back lane");
  const [anon, setAnon] = useState(true); const [busy, setBusy] = useState(false);
  const [res, setRes] = useState<{ k: string; gaps?: string[] } | null>(null);
  const send = async () => {
    setBusy(true); setRes(null);
    const r = await fetch("/api/reports", { method: "POST", body: JSON.stringify({ text, area, anonymous: anon }) });
    const j = await r.json(); setBusy(false);
    if (!j.ok) return setRes({ k: "notSafety" });
    setRes(j.duplicate ? { k: "dup" } : { k: "thanks", gaps: j.ticket?.gaps });
    setText(""); done();
  };
  return (<>
    <h1>{t("rTitle")}</h1><p>{t("rSub")}</p>
    <label htmlFor="t"><b>{t("yourReport")}</b></label>
    <textarea id="t" rows={4} value={text} onChange={(e) => setText(e.target.value)} placeholder={t("ph")} />
    <label htmlFor="a"><b>{t("where")}</b></label>
    <select id="a" value={area} onChange={(e) => setArea(e.target.value)}>{Object.keys(POS).map((a) => <option key={a}>{a}</option>)}</select>
    <fieldset style={{ border: 0, padding: 0 }}><legend><b>{t("reportAs")}</b></legend>
      <label><input type="radio" checked={anon} onChange={() => setAnon(true)} /> {t("anon")}</label><br />
      <label><input type="radio" checked={!anon} onChange={() => setAnon(false)} /> {t("named")}</label></fieldset>
    <button disabled={busy || !text.trim()} onClick={send}>{busy ? t("sending") : t("send")}</button>
    {res && <div className="card" role="status">{res.k === "thanks" ? t("thanks", { s: summary(t, res.gaps) }) : t(res.k)}</div>}
  </>);
}

function Safety({ spaces, add }: { spaces: S[]; add: (b: object) => void }) {
  const t = useT();
  const [f, setF] = useState({ name: "", kind: "Shop", area: Object.keys(POS)[0], hours: "" }); const [sent, setSent] = useState(false);
  const inp = { width: "100%", padding: 12, borderRadius: 12, border: "1px solid var(--line)", background: "var(--bg)", color: "var(--ink)", font: "16px system-ui" } as const;
  return (<><h1>{t("tabSafety")}</h1><p>{t("sSub")}</p>
    <a className="sos fill" href="tel:112">{t("call112")}</a><a className="sos" href="tel:181">{t("call181")}</a>
    <h2>{t("spaces")}</h2><p>{t("spacesSub")}</p>
    {spaces.map((s) => <div className="card" key={s.id}><b>{s.name}</b><p>{s.kind}, {s.area}. {s.hours}. {s.status === "verified" ? t("verified") : t("listed")}</p></div>)}
    <div className="card"><b>{t("runShop")}</b><p>{t("runSub")}</p>
      <label htmlFor="sn"><b>{t("name")}</b></label><input id="sn" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} style={inp} />
      <label htmlFor="sk"><b>{t("type")}</b></label><select id="sk" value={f.kind} onChange={(e) => setF({ ...f, kind: e.target.value })}>{KINDS.map((k) => <option key={k}>{k}</option>)}</select>
      <label htmlFor="sa"><b>{t("area")}</b></label><select id="sa" value={f.area} onChange={(e) => setF({ ...f, area: e.target.value })}>{Object.keys(POS).map((a) => <option key={a}>{a}</option>)}</select>
      <label htmlFor="sh"><b>{t("hours")}</b></label><input id="sh" value={f.hours} onChange={(e) => setF({ ...f, hours: e.target.value })} placeholder={t("hoursPh")} style={inp} />
      <button style={{ width: "100%", marginTop: 12 }} disabled={f.name.trim().length < 2} onClick={() => { add({ add: f }); setSent(true); setF({ ...f, name: "", hours: "" }); }}>{t("volunteer")}</button>
      {sent && <p role="status" style={{ marginTop: 8 }}>{t("volThanks")}</p>}</div></>);
}

function StepUp() {
  const t = useT();
  return (<><h1>{t("tabStepUp")}</h1><p>{t("suSub")}</p>
    <h2>{t("suH")}</h2>{[1, 2, 3, 4].map((n) => <div className="card" key={n}><b>{t("g" + n + "t")}</b><p>{t("g" + n)}</p></div>)}</>);
}

function Wards({ rs, act, pending, verify }: { rs: R[]; act: (b: object) => void; pending: S[]; verify: (id: string) => void }) {
  const t = useT();
  const open = rs.filter((r) => r.status !== "closed");
  const closed = rs.filter((r) => r.status === "closed").length;
  const ds = open.map((r) => days(r.createdAt)).sort((a, b) => a - b);
  const median = ds.length ? ds[Math.floor(ds.length / 2)] : 0;
  const wards = [...new Set(open.map((r) => r.ward))].map((w) => { const x = open.filter((r) => r.ward === w); return { w, n: x.length, oldest: Math.max(...x.map((r) => days(r.createdAt))) }; }).sort((a, b) => b.oldest - a.oldest);
  return (<><h1>{t("wTitle")}</h1><p>{t("wSub")}</p>
    <div className="stats"><div className="card"><b>{open.length}</b><p>{t("unresolved")}</p></div><div className="card"><b>{closed}</b><p>{t("closedBy")}</p></div><div className="card"><b>{median}d</b><p>Median</p></div></div>
    <div className="card"><table><caption style={{ textAlign: "left", fontWeight: 700 }}>{t("wByOld")}</caption>
      <thead><tr><th>{t("wardCol")}</th><th>{t("openCol")}</th><th>{t("oldestCol")}</th></tr></thead>
      <tbody>{wards.map((x) => <tr key={x.w}><td>{x.w}</td><td>{x.n}</td><td>{t("daysU", { d: x.oldest })}</td></tr>)}</tbody></table></div>
    <h2>Demo: ward team</h2><p>Pretend to be the ward team. Residents then confirm on the Map screen.</p>
    {open.filter((r) => r.status === "open").map((r) => <div className="card" key={r.id}><b>{r.area}</b><button className="ghost" style={{ width: "100%", marginTop: 8 }} onClick={() => act({ markFixed: r.id })}>Mark as fixed</button></div>)}
    <h2>Demo: safe space requests</h2>{pending.length === 0 && <p>No requests waiting.</p>}
    {pending.map((s) => <div className="card" key={s.id}><b>{s.name}</b><p>{s.kind}, {s.area}</p><button className="ghost" style={{ width: "100%", marginTop: 8 }} onClick={() => verify(s.id)}>Mark verified after visit</button></div>)}</>);
}
