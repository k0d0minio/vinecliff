import type { MetadataRoute } from "next";
import { site } from "@/lib/site";
import { getActiveSpaces } from "@/lib/db/queries";

export const revalidate = 3600;

const fallbackSlugs = ["farmhouse-side-one", "farmhouse-side-two", "carriage-house", "barn", "estate"];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  let slugs = fallbackSlugs;
  try {
    const rows = await getActiveSpaces();
    if (rows.length > 0) slugs = rows.map((s) => s.slug);
  } catch (error) {
    console.error("Sitemap falling back to known space slugs:", error);
  }
  const paths = ["/", "/stay", "/events", "/history", "/around-us", ...slugs.map((s) => `/spaces/${s}`)];
  return paths.map((p) => ({ url: new URL(p, site.url).toString() }));
}
