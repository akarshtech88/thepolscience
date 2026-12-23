import type { CollectionConfig } from "payload";
import { isAdmin, isAdminOrOwner } from "./access";

export const UserPacks: CollectionConfig = {
  slug: "user-packs",
  admin: {
    useAsTitle: "status",
    defaultColumns: [
      "user",
      "pack",
      "questionsRemaining",
      "status",
      "expiresAt",
      "grantedBy",
    ],
  },
  hooks: {
    beforeChange: [
      ({ data, req, operation }) => {
        if (
          operation === "create" &&
          req.user &&
          !data?.razorpayOrderId &&
          !data?.grantedBy
        ) {
          return { ...data, grantedBy: req.user.id };
        }
        return data;
      },
    ],
  },
  access: {
    read: isAdminOrOwner,
    create: isAdmin,
    update: isAdmin,
    delete: isAdmin,
  },
  fields: [
    {
      name: "user",
      type: "relationship",
      relationTo: "users",
      required: true,
    },
    {
      name: "pack",
      type: "relationship",
      relationTo: "packs",
      required: true,
    },
    {
      name: "questionsTotal",
      type: "number",
      required: true,
    },
    {
      name: "questionsRemaining",
      type: "number",
      required: true,
    },
    {
      name: "purchasedAt",
      type: "date",
      required: true,
    },
    {
      name: "expiresAt",
      type: "date",
    },
    {
      name: "status",
      type: "select",
      required: true,
      defaultValue: "active",
      options: [
        { label: "Active", value: "active" },
        { label: "Expired", value: "expired" },
        { label: "Exhausted", value: "exhausted" },
      ],
    },
    {
      name: "razorpayOrderId",
      type: "text",
    },
    {
      name: "razorpayPaymentId",
      type: "text",
    },
    {
      name: "grantedBy",
      type: "relationship",
      relationTo: "users",
    },
  ],
};
