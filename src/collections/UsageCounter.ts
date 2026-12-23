import type { CollectionConfig } from "payload";
import { isAdmin } from "./access";

export const UsageCounter: CollectionConfig = {
  slug: "usage-counter",
  admin: {
    useAsTitle: "date",
  },
  access: {
    read: isAdmin,
    create: isAdmin,
    update: isAdmin,
    delete: isAdmin,
  },
  fields: [
    {
      name: "date",
      type: "text",
      required: true,
      unique: true,
      admin: {
        description: "Pacific Time YYYY-MM-DD",
      },
    },
    {
      name: "count",
      type: "number",
      required: true,
      defaultValue: 0,
    },
  ],
};
