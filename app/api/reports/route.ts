import { NextResponse } from "next/server";
import { combine } from "@/lib/classify";
import { db, rpc, getUser, isDemo } from "@/lib/db";
export const dynamic = "force-dynamic";

const KINDS = ["harassment", "stalking", "groping", "transport", "lighting", "isolated", "other"];
const INCIDENTS = ["harassment", "stalking", "groping", "transport"]; // personal incidents are never merged as duplicates
const needSignIn = () => NextResponse.json({ ok: false, message: "Sign in required" }, { status: 401 });

// Public list: comes from the report_public view, which has no private text, role, type or reporter.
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

    if (b.confirm) { // "I see this too": needs sign-in, one per person (the database enforces it)
      if (!user) return needSignIn();
      const counted = await rpc<boolean>("confirm_report", { p_report: b.confirm, p_user: user.id });
      return NextResponse.json({ ok: true, counted });
    }
    if (b.verify) { // resident votes on a claimed fix: needs sign-in, one per person per claim
      if (!user) return needSignIn();
      const result = await rpc<string>("cast_fix_vote", { p_report: b.verify, p_user: user.id, p_works: !!b.works });
      return NextResponse.json({ ok: true, result });
    }
    if (b.markFixed) { // demo only for now: a real ward-officer sign-in comes later
      if (!isDemo()) return NextResponse.json({ ok: false }, { status: 403 });
      await rpc("claim_fix", { p_report: b.markFixed });
      return NextResponse.json({ ok: true });
    }

    // otherwise: create a report (no sign-in needed, so anyone can report anonymously)
    const text = String(b.text ?? "").slice(0, 500).trim();
    const kind = KINDS.includes(b.kind) ? b.kind : "";
    const ticket = combine(text, kind);
    if (!ticket) return NextResponse.json({ ok: false, message: "not a safety report" }, { status: 422 });

    const areas = await db<any[]>(`areas?name=eq.${encodeURIComponent(String(b.area))}&select=id`);
    if (!areas.length) return NextResponse.json({ ok: false, message: "unknown area" }, { status: 422 });
    const areaId = areas[0].id;

    if (!INCIDENTS.includes(kind)) {
      const dup = await db<any[]>(`reports?area_id=eq.${areaId}&status=neq.closed&fix=eq.${ticket.fix}&select=id&limit=1`);
      if (dup.length) return NextResponse.json({ ok: true, duplicate: true, ticket });
    }

    const named = b.anonymous === false && !!user; // a name is only attached if she chose it AND is signed in
    await db("reports", {
      method: "POST", headers: { Prefer: "return=minimal" },
      body: JSON.stringify({
        area_id: areaId, kind: kind || null, role: b.role === "witnessed" ? "witnessed" : "experienced", body: text,
        anonymous: !named, reporter_id: named ? user!.id : null,
        gaps: ticket.gaps, fix: ticket.fix, severity: ticket.severity, urgency: ticket.urgency,
      }),
    });
    return NextResponse.json({ ok: true, ticket });
  } catch (e) { console.error(e); return NextResponse.json({ ok: false, message: "Server error" }, { status: 500 }); }
}
