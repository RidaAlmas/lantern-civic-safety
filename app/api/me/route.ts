import { NextResponse } from "next/server";
import { getUser, isAdmin } from "@/lib/db";
export const dynamic = "force-dynamic";
// Tells the page whether to show the Review tab.
export async function GET(req: Request) {
  try {
    const user = await getUser(req);
    return NextResponse.json({ admin: user ? await isAdmin(user.id) : false });
  } catch (e) { console.error(e); return NextResponse.json({ admin: false }); }
}
