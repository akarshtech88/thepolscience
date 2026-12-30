import type { Field, GlobalConfig } from "payload";
import { isAdmin } from "../collections/access";
import { buildSeoTab } from "./seoFields";

function buildTrackFields(prefix: "psir" | "ugc" | "gs2"): Field[] {
  return [
    { name: `${prefix}Label`, type: "text", label: "Track Label" },
    { name: `${prefix}Eyebrow`, type: "text", label: "Eyebrow" },
    { name: `${prefix}Title`, type: "text", label: "Title" },
    { name: `${prefix}Description`, type: "textarea", label: "Description" },
    {
      name: `${prefix}Books`,
      type: "array",
      label: "Books / Notes PDFs",
      fields: [
        { name: "itemId", type: "text", required: true },
        { name: "unitLabel", type: "text", required: true },
        { name: "badge", type: "text", required: true },
        { name: "title", type: "text", required: true },
        { name: "subtitle", type: "textarea", required: true },
        { name: "coverImage", type: "upload", relationTo: "media" },
        { name: "coverUrl", type: "text" },
        { name: "pdfFile", type: "upload", relationTo: "media" },
        { name: "pdfUrl", type: "text" },
        { name: "pagesHint", type: "text", required: true },
        {
          name: "topics",
          type: "array",
          fields: [{ name: "name", type: "text", required: true }],
        },
        { name: "externalUrl", type: "text" },
      ],
    },
    {
      name: `${prefix}Pyqs`,
      type: "array",
      label: "PYQs",
      fields: [
        { name: "itemId", type: "text", required: true },
        { name: "year", type: "text", required: true },
        { name: "paper", type: "text", required: true },
        { name: "marks", type: "text", required: true },
        { name: "question", type: "textarea", required: true },
        {
          name: "thinkers",
          type: "array",
          fields: [{ name: "name", type: "text", required: true }],
        },
        { name: "intro", type: "textarea", required: true },
        {
          name: "body",
          type: "array",
          fields: [{ name: "point", type: "textarea", required: true }],
        },
        { name: "conclusion", type: "textarea", required: true },
      ],
    },
    {
      name: `${prefix}Flashcards`,
      type: "array",
      label: "Flashcards",
      fields: [
        { name: "itemId", type: "text", required: true },
        { name: "category", type: "text", required: true },
        { name: "front", type: "textarea", required: true },
        { name: "back", type: "textarea", required: true },
        { name: "keyWork", type: "text", required: true },
      ],
    },
    {
      name: `${prefix}Mcqs`,
      type: "array",
      label: "MCQs",
      fields: [
        { name: "itemId", type: "text", required: true },
        { name: "topic", type: "text", required: true },
        { name: "question", type: "textarea", required: true },
        {
          name: "options",
          type: "array",
          fields: [{ name: "text", type: "text", required: true }],
        },
        { name: "correctIndex", type: "number", required: true, defaultValue: 0 },
        { name: "explanation", type: "textarea", required: true },
      ],
    },
    {
      name: `${prefix}ClassNotes`,
      type: "array",
      label: "Class Notes",
      fields: [
        { name: "itemId", type: "text", required: true },
        { name: "moduleNo", type: "text", required: true },
        { name: "title", type: "text", required: true },
        { name: "duration", type: "text", required: true },
        { name: "summary", type: "textarea", required: true },
        {
          name: "keyTakeaways",
          type: "array",
          fields: [{ name: "text", type: "text", required: true }],
        },
        { name: "linkedPdfId", type: "text" },
      ],
    },
  ];
}

export const ResourcesPage: GlobalConfig = {
  slug: "resources-page",
  label: "Resources Page",
  access: {
    read: () => true,
    update: isAdmin,
  },
  fields: [
    {
      type: "tabs",
      tabs: [
        { label: "1. PSIR Optional", fields: buildTrackFields("psir") },
        { label: "2. UGC NET / JRF", fields: buildTrackFields("ugc") },
        { label: "3. GS Paper 2", fields: buildTrackFields("gs2") },
        buildSeoTab(),
      ],
    },
  ],
};
