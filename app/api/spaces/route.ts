import { NextResponse } from "next/server";
import { loadSpaces } from "@/lib/store";
export const dynamic = "force-dynamic";
// Read-only. Safe spaces are added by maintainers after verification (see README), never by the public.
export async function GET() {
  const spaces = await loadSpaces();
  return NextResponse.json(spaces.filter((s) => s.status !== "pending"));
}
