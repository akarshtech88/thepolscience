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

    if (!user) {
      return NextResponse.json(
        { error: "Please sign in to purchase a pack." },
        { status: 401 },
      );
    }

    const keyId = process.env.RAZORPAY_KEY_ID;
    const keySecret = process.env.RAZORPAY_KEY_SECRET;
    const publicKeyId = process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || keyId;

    if (!keyId || !keySecret || !publicKeyId) {
      return NextResponse.json(
        { error: "Payment gateway is not configured on the server yet." },
        { status: 500 },
      );
    }

    const body = (await req.json().catch(() => ({}))) as { packId?: string };
    const packId = String(body?.packId ?? "").trim();

    if (!packId) {
      return NextResponse.json(
        { error: "Please select a pack first." },
        { status: 400 },
      );
    }

    const pack = await payload
      .findByID({
        collection: "packs",
        id: packId,
        overrideAccess: true,
      })
      .catch(() => null);

    if (!pack || !pack.isActive) {
      return NextResponse.json(
        { error: "Selected pack is not available." },
        { status: 404 },
      );
    }

    // Calculate amount strictly on the server from the Pack record
    const amountPaise = Math.round(Number(pack.priceInr) * 100);
    if (!Number.isFinite(amountPaise) || amountPaise <= 0) {
      return NextResponse.json(
        { error: "Invalid pack price configuration." },
        { status: 400 },
      );
    }

    const basicAuth = Buffer.from(`${keyId}:${keySecret}`).toString("base64");
    const rzpRes = await fetch("https://api.razorpay.com/v1/orders", {
      method: "POST",
      headers: {
        Authorization: `Basic ${basicAuth}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        amount: amountPaise,
        currency: "INR",
        receipt: `pack_${pack.id}_${Date.now()}`,
        notes: {
          userId: String(user.id),
          packId: String(pack.id),
          packName: pack.name,
        },
      }),
    });

    const rzpData = (await rzpRes.json().catch(() => ({}))) as {
      id?: string;
      error?: { description?: string };
    };

    if (!rzpRes.ok || !rzpData.id) {
      console.error("Razorpay order creation failed:", rzpData);
      return NextResponse.json(
        {
          error:
            rzpData?.error?.description ||
            "Could not create Razorpay order. Please check test keys.",
        },
        { status: 502 },
      );
    }

    await payload.create({
      collection: "orders",
      overrideAccess: true,
      data: {
        user: user.id,
        pack: pack.id,
        amount: pack.priceInr,
        status: "created",
        razorpayOrderId: rzpData.id,
      },
    });

    return NextResponse.json({
      orderId: rzpData.id,
      amount: amountPaise,
      currency: "INR",
      keyId: publicKeyId,
      packName: pack.name,
      packDescription: pack.description || "",
      user: {
        name: user.name || "",
        email: user.email || "",
      },
    });
  } catch (err) {
    console.error("POST /api/packs/checkout error:", err);
    return NextResponse.json(
      { error: "Unable to initiate checkout right now." },
      { status: 500 },
    );
  }
}
