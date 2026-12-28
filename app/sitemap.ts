import type { MetadataRoute } from "next"
import { notFound } from "next/navigation"
import { origin, pages } from "@/lib/discovery"

export default function sitemap(): MetadataRoute.Sitemap {
  if (!origin) notFound()
  return pages.map((path) => ({ url: origin + path }))
}
