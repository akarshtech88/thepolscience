import type { CollectionConfig } from "payload";
import { isAdmin, isAdminOrOwner } from "./access";

export const PracticeProgress: CollectionConfig = {
  slug: "practice-progress",
  labels: {
    singular: "Practice Progress",
    plural: "Practice Progress",
  },
  admin: {
    useAsTitle: "userEmail",
    defaultColumns: [
      "userEmail",
      "track",
      "mcqAttempted",
      "mcqCorrect",
      "flashcardsViewed",
      "flashcardsMastered",
      "lastActivityAt",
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
      index: true,
    },
    {
      name: "userEmail",
      type: "text",
      required: true,
    },
    {
      name: "track",
      type: "select",
      required: true,
      options: [
        { label: "PSIR Optional", value: "psir" },
        { label: "UGC NET / JRF", value: "ugc" },
        { label: "GS Paper 2", value: "gs2" },
      ],
    },
    {
      name: "mcqAttempted",
      type: "number",
      defaultValue: 0,
      min: 0,
    },
    {
      name: "mcqCorrect",
      type: "number",
      defaultValue: 0,
      min: 0,
    },
    {
      name: "flashcardsViewed",
      type: "number",
      defaultValue: 0,
      min: 0,
    },
    {
      name: "flashcardsMastered",
      type: "number",
      defaultValue: 0,
      min: 0,
    },
    {
      name: "lastActivityAt",
      type: "date",
    },
  ],
};
