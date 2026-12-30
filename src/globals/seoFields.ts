import type { Tab } from "payload";

export function buildSeoTab(): Tab {
  return {
    label: "SEO",
    fields: [
      {
        name: "seo",
        type: "group",
        label: "Search & Social Metadata",
        fields: [
          {
            name: "metaTitle",
            type: "text",
            label: "Meta Title",
            admin: {
              description:
                "Optional override for the page <title> and OpenGraph title.",
            },
          },
          {
            name: "metaDescription",
            type: "textarea",
            label: "Meta Description",
            admin: {
              description:
                "Optional override for meta description and social sharing.",
            },
          },
          {
            name: "keywords",
            type: "text",
            label: "Keywords (comma-separated)",
          },
          {
            name: "ogImage",
            type: "upload",
            relationTo: "media",
            label: "Social Share Image (OG Image)",
          },
          {
            name: "noIndex",
            type: "checkbox",
            label: "Hide from search engines (noindex)",
            defaultValue: false,
          },
        ],
      },
    ],
  };
}
