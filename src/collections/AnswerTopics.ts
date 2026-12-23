import type { CollectionConfig } from "payload";
import { isAdmin } from "./access";

export const AnswerTopics: CollectionConfig = {
  slug: "answer-topics",
  admin: {
    useAsTitle: "label",
  },
  access: {
    read: () => true,
    create: isAdmin,
    update: isAdmin,
    delete: isAdmin,
  },
  fields: [
    {
      name: "track",
      type: "select",
      required: true,
      options: [
        { label: "PSIR Optional", value: "psir" },
        { label: "GS Paper 2", value: "gs2" },
      ],
    },
    {
      name: "label",
      type: "text",
      required: true,
    },
    {
      name: "sortOrder",
      type: "number",
      defaultValue: 0,
    },
  ],
};
