import { NextResponse } from "next/server";
import { getPayload } from "payload";
import config from "@/payload.config";
import {
  runCurrentTrackerSync,
  type CurrentTrackerSyncResult,
} from "@/lib/server/currentTrackerSync";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

const COOLDOWN_MS = 30 * 60 * 1000;
let lastAttemptAt = 0;
let inFlightSync: Promise<CurrentTrackerSyncResult> | null = null;

function getKolkataTodayStartIso(): string {
  const todayKolkata = new Date().toLocaleDateString("en-CA", {
    timeZone: "Asia/Kolkata",
  });
  return new Date(`${todayKolkata}T00:00:00+05:30`).toISOString();
}

export async function POST() {
  try {
    const payloadConfig = await config;
    const payload = await getPayload({ config: payloadConfig });

    const todayStartIso = getKolkataTodayStartIso();
    const existingToday = await payload.find({
      collection: "current-affairs",
      where: {
        publishedDate: { greater_than_equal: todayStartIso },
      },
      limit: 1,
      overrideAccess: true,
    });

    if (existingToday.docs.length > 0) {
      return NextResponse.json({ synced: false, reason: "already_populated" });
    }

    const now = Date.now();
    if (!inFlightSync && now - lastAttemptAt < COOLDOWN_MS) {
      return NextResponse.json({ synced: false, reason: "cooldown" });
    }

    if (!inFlightSync) {
      lastAttemptAt = now;
      inFlightSync = runCurrentTrackerSync().finally(() => {
        inFlightSync = null;
      });
    }

    const result = await inFlightSync;
    return NextResponse.json({ synced: true, ...result });
  } catch (err) {
    console.error("Current Tracker auto-sync error:", err);
    return NextResponse.json({ synced: false, reason: "error" }, { status: 200 });
  }
}
