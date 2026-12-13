import { NextResponse } from "next/server";
export const dynamic = "force-dynamic";
// Tells the page whether to show the demo-only ward-team controls.
export async function GET() { return NextResponse.json({ demo: process.env.ALLOW_DEMO_ADMIN === "true" }); }
