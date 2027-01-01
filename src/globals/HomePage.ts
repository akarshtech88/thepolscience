import type { Field, GlobalConfig } from "payload";
import { revalidatePath, revalidateTag } from "next/cache";
import { isAdmin } from "../collections/access";
import { buildSeoTab } from "./seoFields";

function resourceCardFields(): Field[] {
  return [
    { name: "index", type: "text", required: true },
    { name: "unitLabel", type: "text", required: true },
    { name: "metaRight", type: "text", required: true },
    { name: "title", type: "text", required: true },
    { name: "subtitle", type: "text", required: true },
    { name: "coverImage", type: "upload", relationTo: "media" },
    { name: "coverUrl", type: "text" },
    {
      name: "actions",
      type: "array",
      fields: [
        { name: "label", type: "text", required: true },
        { name: "href", type: "text", required: true },
        { name: "external", type: "checkbox", defaultValue: false },
      ],
    },
  ];
}

export const HomePage: GlobalConfig = {
  slug: "home-page",
  label: "Home Page",
  access: {
    read: () => true,
    update: isAdmin,
  },
  hooks: {
    afterChange: [
      () => {
        try {
          revalidateTag("home-page", "max");
          revalidatePath("/");
        } catch {
          // Ignore outside Next.js request context
        }
      },
    ],
  },
  fields: [
    {
      type: "tabs",
      tabs: [
        {
          label: "1. Hero Banner",
          fields: [
            { name: "heroBadge", type: "text" },
            { name: "heroHeading", type: "text" },
            { name: "heroDescription", type: "textarea" },
            { name: "heroPrimaryCtaLabel", type: "text" },
            { name: "heroPrimaryCtaHref", type: "text" },
            { name: "heroSecondaryCtaLabel", type: "text" },
            { name: "heroSecondaryCtaHref", type: "text" },
            { name: "heroStudentsCount", type: "number" },
            { name: "heroYearsCount", type: "number" },
            { name: "heroBannerImage", type: "upload", relationTo: "media" },
          ],
        },
        {
          label: "2. Toppers & Stories",
          fields: [
            { name: "toppersEyebrow", type: "text" },
            { name: "toppersHeading", type: "text" },
            { name: "toppersDescription", type: "textarea" },
            {
              name: "rankers",
              type: "array",
              fields: [
                { name: "initials", type: "text", required: true },
                { name: "rank", type: "text", required: true },
                { name: "detail", type: "text", required: true },
              ],
            },
            {
              name: "stories",
              type: "array",
              fields: [
                { name: "title", type: "text", required: true },
                { name: "subtitle", type: "text", required: true },
                { name: "rankLabel", type: "text", required: true },
                { name: "thumbnailImage", type: "upload", relationTo: "media" },
                { name: "thumbnailUrl", type: "text" },
                { name: "youtubeEmbedUrl", type: "text" },
                {
                  name: "description",
                  type: "textarea",
                  label: "Ranker Story / Description",
                },
              ],
            },
          ],
        },
        {
          label: "3. About Mentor",
          fields: [
            { name: "aboutPortraitImage", type: "upload", relationTo: "media" },
            { name: "aboutPortraitUrl", type: "text" },
            { name: "aboutRoleLabel", type: "text" },
            { name: "aboutName", type: "text" },
            { name: "aboutExperienceValue", type: "text" },
            { name: "aboutExperienceLabel", type: "text" },
            { name: "aboutEyebrow", type: "text" },
            { name: "aboutHeadingLead", type: "text" },
            { name: "aboutHeadingHighlight", type: "text" },
            {
              name: "aboutParagraphs",
              type: "array",
              fields: [{ name: "text", type: "textarea", required: true }],
            },
            {
              name: "aboutCredentials",
              type: "array",
              fields: [
                { name: "index", type: "text", required: true },
                { name: "category", type: "text", required: true },
                { name: "title", type: "text", required: true },
                { name: "description", type: "textarea", required: true },
              ],
            },
          ],
        },
        {
          label: "4. Learning Resources",
          fields: [
            { name: "resourcesEyebrow", type: "text" },
            { name: "resourcesHeading", type: "text" },
            { name: "resourcesDescription", type: "textarea" },
            { name: "psirPapers", type: "array", fields: resourceCardFields() },
            { name: "psirKits", type: "array", fields: resourceCardFields() },
            {
              name: "ugcResources",
              type: "array",
              fields: resourceCardFields(),
            },
            {
              name: "gs2Resources",
              type: "array",
              fields: resourceCardFields(),
            },
          ],
        },
        {
          label: "5. Student Messages",
          fields: [
            { name: "messagesHeading", type: "text" },
            {
              name: "studentMessages",
              type: "array",
              fields: [
                { name: "badge", type: "text", required: true },
                { name: "quote", type: "textarea", required: true },
                { name: "tilt", type: "text" },
                { name: "innerSurface", type: "text" },
                { name: "badgeColor", type: "text" },
              ],
            },
          ],
        },
        buildSeoTab(),
      ],
    },
  ],
};
