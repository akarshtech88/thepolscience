import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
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
    const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;
    if (!webhookSecret) {
      return NextResponse.json(
        { error: "RAZORPAY_WEBHOOK_SECRET is not configured." },
        { status: 500 },
      );
    }

    const signature = req.headers.get("x-razorpay-signature") ?? "";
    const rawBody = await req.text();

    const expected = crypto
      .createHmac("sha256", webhookSecret)
      .update(rawBody)
      .digest("hex");

    if (!signature || !safeTimingEqual(expected, signature)) {
      return NextResponse.json(
        { error: "Invalid webhook signature." },
        { status: 400 },
      );
    }

    const event = JSON.parse(rawBody) as {
      event?: string;
      payload?: {
        payment?: { entity?: { id?: string; order_id?: string } };
        order?: { entity?: { id?: string } };
      };
    };

    const payloadConfig = await config;
    const payload = await getPayload({ config: payloadConfig });

    if (event.event === "payment.captured" || event.event === "order.paid") {
      const razorpayOrderId =
        event.payload?.payment?.entity?.order_id ||
        event.payload?.order?.entity?.id ||
        "";
      const razorpayPaymentId = event.payload?.payment?.entity?.id || "";

      if (razorpayOrderId) {
        await activateOrderAndCreateUserPack(payload, {
          razorpayOrderId,
          razorpayPaymentId,
        });
      }
    } else if (event.event === "payment.failed") {
      const razorpayOrderId = event.payload?.payment?.entity?.order_id || "";
      if (razorpayOrderId) {
        const orderRes = await payload.find({
          collection: "orders",
          where: {
            and: [
              { razorpayOrderId: { equals: razorpayOrderId } },
              { status: { equals: "created" } },
            ],
          },
          limit: 1,
          overrideAccess: true,
        });
        if (orderRes.docs[0]) {
          await payload.update({
            collection: "orders",
            id: orderRes.docs[0].id,
            data: { status: "failed" },
            overrideAccess: true,
          });
        }
      }
    }

    return NextResponse.json({ received: true });
  } catch (err) {
    console.error("POST /api/razorpay/webhook error:", err);
    return NextResponse.json(
      { error: "Webhook processing failed." },
      { status: 500 },
    );
  }
}
