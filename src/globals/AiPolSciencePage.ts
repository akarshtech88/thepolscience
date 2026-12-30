import type { GlobalConfig } from "payload";
import { isAdmin } from "../collections/access";
import { buildSeoTab } from "./seoFields";

export const AiPolSciencePage: GlobalConfig = {
  slug: "ai-polscience-page",
  label: "AI PolScience Page",
  access: {
    read: () => true,
    update: isAdmin,
  },
  fields: [
    {
      type: "tabs",
      tabs: [
        {
          label: "Hub Header",
          fields: [
            { name: "eyebrow", type: "text" },
            { name: "heading", type: "text" },
            { name: "description", type: "textarea" },
          ],
        },
        {
          label: "1. Daily Answer Writing",
          fields: [
            { name: "dailyBadge", type: "text" },
            { name: "dailyTitle", type: "text" },
            { name: "dailyDescription", type: "textarea" },
            { name: "dailyBatchLabel", type: "text" },
            { name: "dailyBatchDates", type: "text" },
            { name: "dailyCtaLabel", type: "text" },
          ],
        },
        {
          label: "2. Complete PSIR Coverage",
          fields: [
            { name: "coverageBadge", type: "text" },
            { name: "coverageTitle", type: "text" },
            { name: "coverageDescription", type: "textarea" },
            { name: "coverageBullet1", type: "text" },
            { name: "coverageBullet2", type: "text" },
            { name: "coverageCtaLabel", type: "text" },
          ],
        },
        {
          label: "3. GS Daily Writing",
          fields: [
            { name: "gsBadge", type: "text" },
            { name: "gsTitle", type: "text" },
            { name: "gsDescription", type: "textarea" },
            { name: "gsBullet1", type: "text" },
            { name: "gsBullet2", type: "text" },
            { name: "gsCtaLabel", type: "text" },
          ],
        },
        buildSeoTab(),
      ],
    },
  ],
};
