import { NextResponse } from "next/server";
import { getUser, isAdmin, rpc } from "@/lib/db";
export const dynamic = "force-dynamic";
// Approve or reject a held report. Admins only (the database function checks the role as well).
export async function POST(req: Request) {
  try {
    const user = await getUser(req);
    if (!user) return NextResponse.json({ ok: false }, { status: 401 });
    if (!(await isAdmin(user.id))) return NextResponse.json({ ok: false }, { status: 403 });
    const b = await req.json();
    if (!["approved", "rejected"].includes(b.decision)) return NextResponse.json({ ok: false }, { status: 422 });
    await rpc("review_report", { p_report: b.id, p_user: user.id, p_decision: b.decision });
    return NextResponse.json({ ok: true });
  } catch (e) { console.error(e); return NextResponse.json({ ok: false }, { status: 500 }); }
}
