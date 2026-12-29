import type { MetadataRoute } from "next";
import { siteBaseUrl } from "@/lib/email";

export default function robots(): MetadataRoute.Robots {
  if (process.env.VERCEL_TARGET_ENV !== "production") {
    return { rules: { userAgent: "*", disallow: "/" } };
  }
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/admin", "/api"] },
    sitemap: `${siteBaseUrl()}/sitemap.xml`,
  };
}
