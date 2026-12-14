import { NextResponse } from "next/server";
import { db } from "@/lib/db";
export const dynamic = "force-dynamic";
// Read-only. Safe spaces are added by maintainers after verification, never by the public.
export async function GET() {
  try {
    const rows = await db<any[]>("safe_spaces?select=id,name,kind,lat,lng,hours,women_friendly,status,areas(name)");
    return NextResponse.json(rows.map((s) => ({ id: s.id, name: s.name, kind: s.kind, area: s.areas?.name ?? "", lat: s.lat, lng: s.lng, hours: s.hours, womenFriendly: s.women_friendly, status: s.status })));
  } catch (e) { console.error(e); return NextResponse.json({ error: "Server error" }, { status: 500 }); }
}
