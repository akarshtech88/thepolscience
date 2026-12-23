import type { Payload } from "payload";

export interface ActivateResult {
  alreadyActivated: boolean;
  userPackId: string;
}

/**
 * Idempotently marks an Order as paid and creates its UserPack.
 * Uses an atomic `status != paid -> paid` update on Orders so simultaneous
 * verify + webhook calls can never create duplicate UserPacks.
 */
export async function activateOrderAndCreateUserPack(
  payload: Payload,
  params: {
    razorpayOrderId: string;
    razorpayPaymentId: string;
    razorpaySignature?: string;
  },
): Promise<ActivateResult | null> {
  const { razorpayOrderId, razorpayPaymentId, razorpaySignature } = params;

  const orderRes = await payload.find({
    collection: "orders",
    where: { razorpayOrderId: { equals: razorpayOrderId } },
    limit: 1,
    depth: 1,
    overrideAccess: true,
  });

  const order = orderRes.docs[0];
  if (!order) return null;

  // Check if a UserPack already exists for this order
  const existingUserPack = await payload.find({
    collection: "user-packs",
    where: { razorpayOrderId: { equals: razorpayOrderId } },
    limit: 1,
    overrideAccess: true,
  });

  if (existingUserPack.docs[0]) {
    if (order.status !== "paid") {
      await payload.update({
        collection: "orders",
        id: order.id,
        data: {
          status: "paid",
          razorpayPaymentId: razorpayPaymentId || order.razorpayPaymentId,
          razorpaySignature: razorpaySignature || order.razorpaySignature,
        },
        overrideAccess: true,
      });
    }
    return {
      alreadyActivated: true,
      userPackId: String(existingUserPack.docs[0].id),
    };
  }

  // Atomic claim: transition Order status from created/failed -> paid
  const claimed = await payload.update({
    collection: "orders",
    where: {
      and: [
        { id: { equals: order.id } },
        { status: { not_equals: "paid" } },
      ],
    },
    data: {
      status: "paid",
      razorpayPaymentId,
      ...(razorpaySignature ? { razorpaySignature } : {}),
    },
    overrideAccess: true,
  });

  if (claimed.docs.length === 0) {
    // Another concurrent request already claimed this order; return existing pack if created
    const retryPack = await payload.find({
      collection: "user-packs",
      where: { razorpayOrderId: { equals: razorpayOrderId } },
      limit: 1,
      overrideAccess: true,
    });
    return {
      alreadyActivated: true,
      userPackId: retryPack.docs[0] ? String(retryPack.docs[0].id) : "",
    };
  }

  const userId =
    typeof order.user === "object" && order.user !== null
      ? order.user.id
      : order.user;

  const packId =
    typeof order.pack === "object" && order.pack !== null
      ? order.pack.id
      : order.pack;

  const pack = await payload.findByID({
    collection: "packs",
    id: packId,
    overrideAccess: true,
  });

  const now = new Date();
  const validityDays = pack?.validityDays ?? 30;
  let expiresAt = new Date(now.getTime() + validityDays * 86400_000);

  if (pack?.kind === "daily_programme" && pack.programmeEnd) {
    const progEnd = new Date(pack.programmeEnd);
    if (!Number.isNaN(progEnd.getTime()) && progEnd > now) {
      expiresAt = progEnd;
    }
  }

  const questionCount = pack?.questionCount ?? 0;

  const createdUserPack = await payload.create({
    collection: "user-packs",
    overrideAccess: true,
    data: {
      user: userId,
      pack: packId,
      questionsTotal: questionCount,
      questionsRemaining: questionCount,
      purchasedAt: now.toISOString(),
      expiresAt: expiresAt.toISOString(),
      status: "active",
      razorpayOrderId,
      razorpayPaymentId,
    },
  });

  return {
    alreadyActivated: false,
    userPackId: String(createdUserPack.id),
  };
}
