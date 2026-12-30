import { NextRequest, NextResponse } from "next/server";
import { getPayload } from "payload";
import config from "@/payload.config";

export async function POST(req: NextRequest) {
  try {
    const payloadConfig = await config;
    const payload = await getPayload({ config: payloadConfig });
    const { user } = await payload.auth({ headers: req.headers });

    if (!user) {
      return NextResponse.json(
        { error: "Please sign in first." },
        { status: 401 },
      );
    }

    const body = await req.json().catch(() => ({}));
    const rawPhone = String(body?.phone ?? "");
    const digits = rawPhone.replace(/\D/g, "").slice(0, 10);

    if (digits.length !== 10) {
      return NextResponse.json(
        { error: "Please enter a valid 10-digit phone number." },
        { status: 400 },
      );
    }

    await payload.update({
      collection: "users",
      id: user.id,
      overrideAccess: true,
      data: {
        phone: digits,
      },
    });

    return NextResponse.json({ ok: true, phone: digits }, { status: 200 });
  } catch (err) {
    console.error("Save phone error:", err);
    return NextResponse.json(
      { error: "Unable to save phone number. Please try again." },
      { status: 500 },
    );
  }
}
