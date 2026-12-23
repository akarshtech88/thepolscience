import type { CollectionConfig } from "payload";
import { isAdmin, isAdminField } from "./access";

export const AnswerQuestions: CollectionConfig = {
  slug: "answer-questions",
  admin: {
    useAsTitle: "questionText",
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
      name: "topic",
      type: "relationship",
      relationTo: "answer-topics",
      required: true,
    },
    {
      name: "questionText",
      type: "textarea",
      required: true,
    },
    {
      name: "paper",
      type: "text",
      required: true,
    },
    {
      name: "maxMarks",
      type: "number",
      required: true,
      defaultValue: 15,
    },
    {
      name: "wordLimit",
      type: "number",
      required: true,
      defaultValue: 200,
    },
    {
      name: "modelAnswer",
      type: "textarea",
      access: {
        read: isAdminField,
      },
    },
    {
      name: "markingScheme",
      type: "textarea",
      access: {
        read: isAdminField,
      },
    },
    {
      name: "topperScript",
      type: "textarea",
      access: {
        read: isAdminField,
      },
    },
    {
      name: "topperScriptFile",
      type: "upload",
      relationTo: "media",
      access: {
        read: isAdminField,
      },
    },
    {
      name: "isActive",
      type: "checkbox",
      defaultValue: true,
    },
  ],
};
