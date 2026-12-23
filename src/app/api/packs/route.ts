import { NextResponse } from "next/server";
import { getCachedActivePacks } from "@/lib/server/publicCache";

export async function GET() {
  try {
    const packs = await getCachedActivePacks();
    return NextResponse.json({ packs });
  } catch (err) {
    console.error("GET /api/packs error:", err);
    return NextResponse.json(
      { error: "Unable to load packs." },
      { status: 500 },
    );
  }
}
