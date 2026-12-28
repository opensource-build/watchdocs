import type { MetadataRoute } from "next"
import { origin } from "@/lib/discovery"

export default function robots(): MetadataRoute.Robots {
  if (!origin) return { rules: { userAgent: "*", disallow: "/" } }
  return {
    rules: { userAgent: "*", allow: "/" },
    sitemap: origin + "/sitemap.xml",
  }
}
