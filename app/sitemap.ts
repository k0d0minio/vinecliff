import type { MetadataRoute } from "next";
import { site } from "@/lib/site";
import { getActiveSpaces } from "@/lib/db/queries";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const spaces = await getActiveSpaces();
  const paths = ["/", "/stay", "/events", "/history", "/around-us", ...spaces.map((s) => `/spaces/${s.slug}`)];
  return paths.map((p) => ({ url: new URL(p, site.url).toString() }));
}
