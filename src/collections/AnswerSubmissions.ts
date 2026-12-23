import type { CollectionConfig } from "payload";
import { isAdmin, isAdminOrOwner } from "./access";

export const AnswerSubmissions: CollectionConfig = {
  slug: "answer-submissions",
  admin: {
    useAsTitle: "status",
    defaultColumns: [
      "user",
      "question",
      "status",
      "score",
      "maxMarks",
      "modelUsed",
      "tokensInput",
      "tokensOutput",
      "manualReviewRequested",
      "createdAt",
    ],
    components: {
      beforeListTable: [
        "@/components/admin/AnswerSubmissionsExportBar#AnswerSubmissionsExportBar",
      ],
    },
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
      name: "question",
      type: "relationship",
      relationTo: "answer-questions",
      required: true,
    },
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
      name: "mode",
      type: "select",
      required: true,
      options: [
        { label: "Upload", value: "upload" },
        { label: "Type", value: "type" },
      ],
    },
    {
      name: "file",
      type: "upload",
      relationTo: "media",
    },
    {
      name: "answerText",
      type: "textarea",
    },
    {
      name: "status",
      type: "select",
      required: true,
      defaultValue: "pending",
      options: [
        { label: "Pending", value: "pending" },
        { label: "Evaluating", value: "evaluating" },
        { label: "Evaluated", value: "evaluated" },
        { label: "Failed", value: "failed" },
      ],
    },
    {
      name: "result",
      type: "json",
    },
    {
      name: "score",
      type: "number",
    },
    {
      name: "maxMarks",
      type: "number",
    },
    {
      name: "modelUsed",
      type: "text",
    },
    {
      name: "tokensInput",
      type: "number",
    },
    {
      name: "tokensOutput",
      type: "number",
    },
    {
      name: "attempts",
      type: "number",
      defaultValue: 0,
    },
    {
      name: "errorMessage",
      type: "text",
    },
    {
      name: "manualReviewRequested",
      type: "checkbox",
      defaultValue: false,
    },
  ],
};
