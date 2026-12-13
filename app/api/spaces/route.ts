import { NextResponse } from "next/server";
import { AREAS, KINDS, loadSpaces, saveSpaces, Space } from "@/lib/store";
export const dynamic = "force-dynamic";
export async function GET(req: Request) {
  const all = new URL(req.url).searchParams.get("all");
  const spaces = await loadSpaces();
  return NextResponse.json(all ? spaces : spaces.filter((s) => s.status !== "pending"));
}
export async function POST(req: Request) {
  const b = await req.json();
  const spaces = await loadSpaces();
  if (b.verify) { // demo: ward team marks a space verified after a visit
    const s = spaces.find((x) => x.id === b.verify);
    if (s) s.status = "verified";
    await saveSpaces(spaces); return NextResponse.json({ ok: true });
  }
  const a = b.add ?? {};
  const name = String(a.name ?? "").trim().slice(0, 60);
  if (name.length < 2 || !KINDS.includes(a.kind) || !AREAS[a.area]) return NextResponse.json({ ok: false, message: "Please give a name, type and area." }, { status: 422 });
  const base = AREAS[a.area];
  const s: Space = { id: crypto.randomUUID(), name, kind: a.kind, area: a.area, lat: base.lat + 0.0003, lng: base.lng + 0.0003, hours: String(a.hours ?? "").trim().slice(0, 40), womenFriendly: a.womenFriendly === true, status: "pending" };
  await saveSpaces([...spaces, s]);
  return NextResponse.json({ ok: true });
}
