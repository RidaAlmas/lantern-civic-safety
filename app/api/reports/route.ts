import { NextResponse } from "next/server";
import { combine } from "@/lib/classify";
import { AREAS, load, save, Report } from "@/lib/store";
export const dynamic = "force-dynamic";
// Public list: never include the reporter's free text, role, type or anonymity flag.
export async function GET() { return NextResponse.json((await load()).map(({ text, role, kind, anonymous, ...pub }) => pub)); }
export async function POST(req: Request) {
  const b = await req.json();
  const reports = await load();
  if (b.confirm) { // "I see this too"
    const r = reports.find((x) => x.id === b.confirm);
    if (r) r.confirmations += 1;
    await save(reports); return NextResponse.json({ ok: true });
  }
  if (b.markFixed) { // demo only: a real ward team would sign in
    if (process.env.ALLOW_DEMO_ADMIN !== "true") return NextResponse.json({ ok: false }, { status: 403 });
    const r = reports.find((x) => x.id === b.markFixed);
    if (r && r.status === "open") { r.status = "claimed_fixed"; r.yes = 0; r.no = 0; }
    await save(reports); return NextResponse.json({ ok: true });
  }
  if (b.verify) { // residents confirm or deny the fix
    const r = reports.find((x) => x.id === b.verify);
    if (r && r.status === "claimed_fixed") {
      if (b.works) r.yes = (r.yes ?? 0) + 1; else r.no = (r.no ?? 0) + 1;
      if ((r.yes ?? 0) >= 3 && (r.yes ?? 0) > (r.no ?? 0)) { r.status = "closed"; r.closedAt = new Date().toISOString(); }
      else if ((r.no ?? 0) >= 2) { r.status = "open"; r.yes = 0; r.no = 0; r.reopened = (r.reopened ?? 0) + 1; }
    }
    await save(reports); return NextResponse.json({ ok: true });
  }
  const text = String(b.text ?? "").slice(0, 500).trim();
  const area = AREAS[b.area] ? b.area : "Market back lane";
  const kind = typeof b.kind === "string" ? b.kind : "";
  const ticket = combine(text, kind);
  if (!ticket) return NextResponse.json({ ok: false, message: "This doesn't look like a safety report. Describe lighting, harassment or an isolated street." }, { status: 422 });
  const incident = ["harassment", "stalking", "groping", "transport"].includes(kind); // personal incidents are never merged
  const dup = incident ? undefined : reports.find((r) => r.area === area && r.status !== "closed" && r.ticket.fix === ticket.fix);
  if (dup) return NextResponse.json({ ok: true, duplicate: true, ticket });
  const r: Report = { id: crypto.randomUUID(), area, ward: AREAS[area].ward, text, anonymous: b.anonymous !== false, createdAt: new Date().toISOString(), confirmations: 1, status: "open", ticket, kind: kind || undefined, role: b.role === "witnessed" ? "witnessed" : "experienced" };
  await save([r, ...reports]);
  return NextResponse.json({ ok: true, report: r, ticket });
}
