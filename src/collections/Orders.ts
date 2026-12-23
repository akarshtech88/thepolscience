import type { CollectionConfig } from "payload";
import { isAdmin, isAdminOrOwner } from "./access";

export const Orders: CollectionConfig = {
  slug: "orders",
  admin: {
    useAsTitle: "razorpayOrderId",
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
      name: "amount",
      type: "number",
      required: true,
    },
    {
      name: "status",
      type: "select",
      required: true,
      defaultValue: "created",
      options: [
        { label: "Created", value: "created" },
        { label: "Paid", value: "paid" },
        { label: "Failed", value: "failed" },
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
      name: "razorpaySignature",
      type: "text",
    },
  ],
};
