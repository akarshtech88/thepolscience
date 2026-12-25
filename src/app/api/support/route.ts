import { NextRequest, NextResponse } from "next/server";
import { headers as getHeaders } from "next/headers";
import { getPayload } from "payload";
import config from "@/payload.config";

export async function POST(req: NextRequest) {
  try {
    const headers = await getHeaders();
    const payloadConfig = await config;
    const payload = await getPayload({ config: payloadConfig });
    const { user } = await payload.auth({ headers });

    const body = (await req.json().catch(() => ({}))) as {
      email?: string;
      topic?: string;
      message?: string;
    };

    const email = String(user?.email || body?.email || "").trim();
    const topic = String(body?.topic || "").trim();
    const message = String(body?.message || "").trim();

    if (!email || !email.includes("@")) {
      return NextResponse.json(
        { error: "Please enter a valid email address." },
        { status: 400 },
      );
    }
    if (!topic) {
      return NextResponse.json(
        { error: "Please select what your query is about." },
        { status: 400 },
      );
    }
    if (message.length < 10) {
      return NextResponse.json(
        { error: "Please describe your issue in at least 10 characters." },
        { status: 400 },
      );
    }

    const ticket = await payload.create({
      collection: "support-tickets",
      overrideAccess: true,
      data: {
        ...(user ? { user: user.id } : {}),
        email,
        topic,
        message: message.slice(0, 4000),
        status: "open",
      },
    });

    return NextResponse.json({
      ok: true,
      ticketId: String(ticket.id),
    });
  } catch (err) {
    console.error("POST /api/support error:", err);
    return NextResponse.json(
      { error: "Unable to send your message right now. Please email us directly." },
      { status: 500 },
    );
  }
}
