import type { CollectionConfig } from "payload";
import { isAdmin } from "./access";

export const CurrentAffairs: CollectionConfig = {
  slug: "current-affairs",
  admin: {
    useAsTitle: "title",
    defaultColumns: ["title", "trackerType", "syllabusTag", "publishedDate"],
  },
  access: {
    read: () => true,
    create: isAdmin,
    update: isAdmin,
    delete: isAdmin,
  },
  fields: [
    {
      name: "title",
      type: "text",
      required: true,
    },
    {
      name: "sourceUrl",
      type: "text",
      required: true,
      unique: true,
    },
    {
      name: "publishedDate",
      type: "date",
      required: true,
    },
    {
      name: "trackerType",
      type: "select",
      required: true,
      options: [
        { label: "PSIR", value: "psir" },
        { label: "GS", value: "gs" },
        { label: "Both", value: "both" },
      ],
    },
    {
      name: "syllabusTag",
      type: "text",
      required: true,
    },
    {
      name: "summaryBullets",
      type: "array",
      maxRows: 5,
      fields: [
        {
          name: "point",
          type: "text",
          required: true,
        },
      ],
    },
    {
      name: "thinkers",
      type: "array",
      fields: [
        {
          name: "name",
          type: "text",
          required: true,
        },
      ],
    },
    {
      name: "coreDebate",
      type: "textarea",
    },
    {
      name: "expectedQuestion",
      type: "textarea",
    },
    {
      name: "detailedAnalysis",
      type: "textarea",
    },
  ],
};
