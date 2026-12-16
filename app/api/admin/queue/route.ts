import { NextResponse } from "next/server";
import { db, getUser, isAdmin } from "@/lib/db";
export const dynamic = "force-dynamic";
// Reports held for review, with their full private text. Admins only.
export async function GET(req: Request) {
  try {
    const user = await getUser(req);
    if (!user) return NextResponse.json({ ok: false }, { status: 401 });
    if (!(await isAdmin(user.id))) return NextResponse.json({ ok: false }, { status: 403 });
    const rows = await db<any[]>("reports?review_status=eq.pending&select=id,created_at,body,kind,role,gaps,severity,areas(name)&order=created_at.asc");
    return NextResponse.json(rows.map((r) => ({ id: r.id, createdAt: r.created_at, text: r.body, kind: r.kind, role: r.role, gaps: r.gaps, severity: Number(r.severity), area: r.areas?.name ?? "" })));
  } catch (e) { console.error(e); return NextResponse.json({ ok: false }, { status: 500 }); }
}
