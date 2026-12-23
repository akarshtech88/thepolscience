import type { CollectionConfig } from "payload";
import { isAdmin } from "./access";

export const DailySchedule: CollectionConfig = {
  slug: "daily-schedule",
  admin: {
    useAsTitle: "qNo",
  },
  access: {
    read: () => true,
    create: isAdmin,
    update: isAdmin,
    delete: isAdmin,
  },
  hooks: {
    beforeValidate: [
      async ({ data, req, operation, originalDoc }) => {
        if (!data?.programme || !data?.date) return data;
        const dateKey = new Date(data.date).toISOString().slice(0, 10);
        const start = `${dateKey}T00:00:00.000Z`;
        const end = `${dateKey}T23:59:59.999Z`;

        const existing = await req.payload.find({
          collection: "daily-schedule",
          where: {
            and: [
              { programme: { equals: data.programme } },
              { date: { greater_than_equal: start } },
              { date: { less_than_equal: end } },
            ],
          },
          limit: 2,
          overrideAccess: true,
        });

        const conflict = existing.docs.find((doc) =>
          operation === "update" ? doc.id !== originalDoc?.id : true,
        );
        if (conflict) {
          throw new Error(
            `A schedule entry already exists for ${data.programme} on ${dateKey}.`,
          );
        }
        return data;
      },
    ],
  },
  fields: [
    {
      name: "programme",
      type: "text",
      required: true,
      admin: {
        description: 'e.g. "daily-answer-writing" or "gs-daily"',
      },
    },
    {
      name: "date",
      type: "date",
      required: true,
    },
    {
      name: "qNo",
      type: "text",
      required: true,
    },
    {
      name: "question",
      type: "relationship",
      relationTo: "answer-questions",
      required: true,
    },
    {
      name: "videoUrl",
      type: "text",
    },
    {
      name: "mentorNote",
      type: "textarea",
    },
  ],
};
