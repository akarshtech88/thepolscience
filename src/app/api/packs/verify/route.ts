import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { headers as getHeaders } from "next/headers";
import { getPayload } from "payload";
import config from "@/payload.config";
import { activateOrderAndCreateUserPack } from "@/lib/packs/activate";

function safeTimingEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export async function POST(req: NextRequest) {
  try {
    const headers = await getHeaders();
    const payloadConfig = await config;
    const payload = await getPayload({ config: payloadConfig });
    const { user } = await payload.auth({ headers });

    if (!user) {
      return NextResponse.json(
        { error: "Please sign in to verify your payment." },
        { status: 401 },
      );
    }

    const keySecret = process.env.RAZORPAY_KEY_SECRET;
    if (!keySecret) {
      return NextResponse.json(
        { error: "Payment gateway secret is not configured." },
        { status: 500 },
      );
    }

    const body = (await req.json().catch(() => ({}))) as {
      razorpay_order_id?: string;
      razorpay_payment_id?: string;
      razorpay_signature?: string;
    };

    const razorpayOrderId = String(body?.razorpay_order_id ?? "").trim();
    const razorpayPaymentId = String(body?.razorpay_payment_id ?? "").trim();
    const razorpaySignature = String(body?.razorpay_signature ?? "").trim();

    if (!razorpayOrderId || !razorpayPaymentId || !razorpaySignature) {
      return NextResponse.json(
        { error: "Missing Razorpay payment verification fields." },
        { status: 400 },
      );
    }

    const orderRes = await payload.find({
      collection: "orders",
      where: { razorpayOrderId: { equals: razorpayOrderId } },
      limit: 1,
      overrideAccess: true,
    });

    const order = orderRes.docs[0];
    if (!order) {
      return NextResponse.json({ error: "Order not found." }, { status: 404 });
    }

    const orderUserId =
      typeof order.user === "object" && order.user !== null
        ? String(order.user.id)
        : String(order.user);

    if (orderUserId !== String(user.id)) {
      return NextResponse.json(
        { error: "You are not authorized to verify this order." },
        { status: 403 },
      );
    }

    const expectedSignature = crypto
      .createHmac("sha256", keySecret)
      .update(`${razorpayOrderId}|${razorpayPaymentId}`)
      .digest("hex");

    if (!safeTimingEqual(expectedSignature, razorpaySignature)) {
      if (order.status === "created") {
        await payload.update({
          collection: "orders",
          id: order.id,
          data: { status: "failed" },
          overrideAccess: true,
        });
      }
      return NextResponse.json(
        { error: "Invalid payment signature. Payment not verified." },
        { status: 400 },
      );
    }

    const activation = await activateOrderAndCreateUserPack(payload, {
      razorpayOrderId,
      razorpayPaymentId,
      razorpaySignature,
    });

    if (!activation) {
      return NextResponse.json(
        { error: "Could not activate pack for this order." },
        { status: 500 },
      );
    }

    return NextResponse.json({
      ok: true,
      alreadyActivated: activation.alreadyActivated,
      userPackId: activation.userPackId,
    });
  } catch (err) {
    console.error("POST /api/packs/verify error:", err);
    return NextResponse.json(
      { error: "Payment verification failed. Please contact support." },
      { status: 500 },
    );
  }
}
