import type { MetadataRoute } from "next";
import { siteBaseUrl } from "@/lib/email";
import { getActiveSpaces } from "@/lib/db/queries";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const origin = siteBaseUrl();
  const lastModified = new Date();
  const paths = ["/", "/stay", "/events", "/history", "/history/heritage", "/around-us", "/enquire", "/privacy", "/terms"];
  const spaces = await getActiveSpaces();
  return [
    ...paths.map((path) => ({ url: `${origin}${path}`, lastModified })),
    ...spaces.map((space) => ({
      url: `${origin}/spaces/${space.slug}`,
      lastModified,
    })),
  ];
}
