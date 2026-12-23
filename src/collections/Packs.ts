import type { CollectionConfig } from "payload";
import { isAdmin } from "./access";

export const Packs: CollectionConfig = {
  slug: "packs",
  admin: {
    useAsTitle: "name",
  },
  access: {
    read: () => true,
    create: isAdmin,
    update: isAdmin,
    delete: isAdmin,
  },
  fields: [
    {
      name: "name",
      type: "text",
      required: true,
    },
    {
      name: "kind",
      type: "select",
      required: true,
      options: [
        { label: "Pay Per Questions", value: "pay_per_question" },
        { label: "Daily Programme", value: "daily_programme" },
        { label: "Notes", value: "notes" },
      ],
    },
    {
      name: "description",
      type: "textarea",
    },
    {
      name: "priceInr",
      type: "number",
      required: true,
    },
    {
      name: "questionCount",
      type: "number",
      defaultValue: 0,
    },
    {
      name: "validityDays",
      type: "number",
      defaultValue: 30,
    },
    {
      name: "programmeStart",
      type: "date",
    },
    {
      name: "programmeEnd",
      type: "date",
    },
    {
      name: "badge",
      type: "text",
    },
    {
      name: "isActive",
      type: "checkbox",
      defaultValue: true,
    },
    {
      name: "sortOrder",
      type: "number",
      defaultValue: 0,
    },
  ],
};
