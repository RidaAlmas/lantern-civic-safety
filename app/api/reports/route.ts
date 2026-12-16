import { NextResponse } from "next/server";
import { combine } from "@/lib/classify";
import { db, rpc, getUser, isDemo, allow, ipKey } from "@/lib/db";
export const dynamic = "force-dynamic";

const KINDS = ["harassment", "stalking", "groping", "transport", "lighting", "isolated", "other"];
const INCIDENTS = ["harassment", "stalking", "groping", "transport"]; // personal incidents are never merged as duplicates
const needSignIn = () => NextResponse.json({ ok: false, message: "Sign in required" }, { status: 401 });
const tooMany = () => NextResponse.json({ ok: false, message: "Too many requests" }, { status: 429 });

// Public list: comes from the report_public view (approved reports only, no private text, role, type or reporter).
export async function GET() {
  try {
    const rows = await db<any[]>("report_public?select=*&order=created_at.desc");
    return NextResponse.json(rows.map((r) => ({
      id: r.id, area: r.area, ward: r.ward, createdAt: r.created_at, confirmations: Number(r.confirmations),
      status: r.status, yes: Number(r.yes_votes), no: Number(r.no_votes), reopened: r.reopened_count,
      ticket: { gaps: r.gaps, fix: r.fix, severity: Number(r.severity), urgency: r.urgency, summary: "" },
    })));
  } catch (e) { console.error(e); return NextResponse.json({ error: "Server error" }, { status: 500 }); }
}

export async function POST(req: Request) {
  try {
    const b = await req.json();
    const user = await getUser(req);

    if (b.confirm || b.verify) { // actions that need an account, limited per person
      if (!user) return needSignIn();
      if (!(await allow(`user:${user.id}`, 60, 3600))) return tooMany();
    }
    if (b.confirm) { // "I see this too": one per person (the database enforces it)
      const counted = await rpc<boolean>("confirm_report", { p_report: b.confirm, p_user: user!.id });
      return NextResponse.json({ ok: true, counted });
    }
    if (b.verify) { // resident votes on a claimed fix: one per person per claim
      const result = await rpc<string>("cast_fix_vote", { p_report: b.verify, p_user: user!.id, p_works: !!b.works });
      return NextResponse.json({ ok: true, result });
    }
    if (b.markFixed) { // demo only for now: a real ward-officer sign-in comes later
      if (!isDemo()) return NextResponse.json({ ok: false }, { status: 403 });
      await rpc("claim_fix", { p_report: b.markFixed });
      return NextResponse.json({ ok: true });
    }

    // otherwise: create a report (no sign-in needed, so anyone can report anonymously)
    if (!(await allow(ipKey(req, "report"), 10, 3600))) return tooMany();
    const text = String(b.text ?? "").slice(0, 500).trim();
    const kind = KINDS.includes(b.kind) ? b.kind : "";
    const ticket = combine(text, kind);
    if (!ticket) return NextResponse.json({ ok: false, message: "not a safety report" }, { status: 422 });

    const areas = await db<any[]>(`areas?name=eq.${encodeURIComponent(String(b.area))}&select=id`);
    if (!areas.length) return NextResponse.json({ ok: false, message: "unknown area" }, { status: 422 });
    const areaId = areas[0].id;

    if (!INCIDENTS.includes(kind)) {
      const dup = await db<any[]>(`reports?area_id=eq.${areaId}&status=neq.closed&review_status=eq.approved&fix=eq.${ticket.fix}&select=id&limit=1`);
      if (dup.length) return NextResponse.json({ ok: true, duplicate: true, ticket });
    }

    // A report where the person chose what happened is shown right away. A report with only free text is held
    // for review, because a keyword match cannot tell a real problem from, say, 'please follow our page'.
    const approved = !!kind;
    const named = b.anonymous === false && !!user; // a name is only attached if she chose it AND is signed in
    await db("reports", {
      method: "POST", headers: { Prefer: "return=minimal" },
      body: JSON.stringify({
        area_id: areaId, kind: kind || null, role: b.role === "witnessed" ? "witnessed" : "experienced", body: text,
        anonymous: !named, reporter_id: named ? user!.id : null,
        gaps: ticket.gaps, fix: ticket.fix, severity: ticket.severity, urgency: ticket.urgency,
        review_status: approved ? "approved" : "pending",
      }),
    });
    return NextResponse.json({ ok: true, ticket, pending: !approved });
  } catch (e) { console.error(e); return NextResponse.json({ ok: false, message: "Server error" }, { status: 500 }); }
}
