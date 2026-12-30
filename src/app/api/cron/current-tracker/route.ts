import { NextRequest, NextResponse } from "next/server";
import { runCurrentTrackerSync } from "@/lib/server/currentTrackerSync";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

export async function GET(req: NextRequest) {
  const cronSecret = process.env.CRON_SECRET;
  const authHeader = req.headers.get("authorization");

  if (!cronSecret || authHeader !== `Bearer ${cronSecret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const result = await runCurrentTrackerSync();
    return NextResponse.json(result);
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to sync Current Tracker";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
