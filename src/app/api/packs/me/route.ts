import { NextResponse } from "next/server";
import { headers as getHeaders } from "next/headers";
import { getPayload } from "payload";
import config from "@/payload.config";
import { getActiveUserPacks } from "@/lib/packs/getActiveUserPacks";

export async function GET() {
  try {
    const headers = await getHeaders();
    const payloadConfig = await config;
    const payload = await getPayload({ config: payloadConfig });
    const { user } = await payload.auth({ headers });

    if (!user) {
      return NextResponse.json({ activePacks: [] });
    }

    const activePacks = await getActiveUserPacks(payload, user.id);
    return NextResponse.json({ activePacks });
  } catch (err) {
    console.error("GET /api/packs/me error:", err);
    return NextResponse.json({ activePacks: [] });
  }
}
