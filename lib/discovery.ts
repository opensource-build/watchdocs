import type { Metadata } from "next"
import pkg from "../package.json" with { type: "json" }

export const repository = "https://github.com/opensource-build/watchdocs"
export const description =
  "Plan network and CCTV installations on a floor plan. Label switch ports, review cable routes in 2.5D and save editable surveys or SVG drawings with WatchDocs."
export const guideTitle = "CCTV site survey and network diagram guide | WatchDocs"
export const guideDescription =
  "Learn to map a camera to a switch port, save a floor plan, export an SVG and document a network installation with WatchDocs."

// Only an explicitly configured production origin may supply public URLs.
export function publicOrigin(value?: string) {
  if (!value?.trim()) return undefined
  const url = new URL(value)
  if (
    url.protocol !== "https:" || url.username || url.password || url.pathname !== "/" ||
    url.search || url.hash || value.trim().replace(/\/$/, "") !== url.origin
  ) {
    throw new Error("WATCHDOCS_SITE_URL must be an HTTPS origin without a path, credentials, query or fragment.")
  }
  return url.origin
}

export const origin = publicOrigin(process.env.WATCHDOCS_SITE_URL)
export const pages = ["/", "/guide"] as const
const artwork = `/branding/social-preview-v${pkg.version}.png`

export function pageMetadata(path: (typeof pages)[number], base = origin): Metadata {
  const title = path === "/" ? `WatchDocs v${pkg.version} — Network diagrams and CCTV site surveys` : guideTitle
  const summary = path === "/" ? description : guideDescription
  const url = base ? base + path : undefined
  const images = base ? [{
    url: base + artwork,
    width: 1280,
    height: 640,
    alt: "WatchDocs network diagram with cameras and a switch on a floor plan",
  }] : undefined
  return {
    title,
    description: summary,
    authors: [{ name: "opensource-build", url: repository }],
    applicationName: "WatchDocs",
    robots: { index: !!base, follow: !!base },
    ...(url ? { alternates: { canonical: url } } : {}),
    openGraph: { type: "website", siteName: "WatchDocs", title, description: summary, url, images },
    twitter: { card: images ? "summary_large_image" : "summary", title, description: summary, images },
  }
}

export const software = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name: "WatchDocs",
  description,
  softwareVersion: pkg.version,
  applicationCategory: "UtilitiesApplication",
  operatingSystem: "Web browser",
  author: { "@type": "Organization", name: "opensource-build" },
  license: "https://opensource.org/license/mit",
  ...(origin ? { url: origin + "/", image: origin + artwork } : {}),
  isBasedOn: {
    "@type": "SoftwareSourceCode",
    name: "WatchDocs",
    codeRepository: repository,
    programmingLanguage: "TypeScript",
    version: pkg.version,
  },
}

export const faq = [
  {
    question: "What image formats can I use for a floor plan?",
    answer: "Choose a PNG, JPEG or WebP image up to 5 MiB, 8,192 pixels per side and 16 megapixels. Use the opacity slider to make cable runs easier to see.",
  },
  {
    question: "How do I identify the switch port for a camera?",
    answer: "Open Objects and select the cable. In the East Annex example, C-01 connects the entrance camera CAM-01 to port P08 on SW-01. Port labels are entered by the installer.",
  },
  {
    question: "Does the angled view measure coverage or cable length?",
    answer: "The 2.5D view projects the same drawing for review. One floor plan pixel equals one drawing unit. Confirm physical distances and camera coverage on site.",
  },
  {
    question: "How do I transfer a survey to another computer?",
    answer: "In 2D, choose Save. Transfer the JSON file, then choose Open on the other computer and confirm replacement. The 2.0 format embeds the plan. A legacy 1.0 file may need the image reattached. The import limit is 10 MiB.",
  },
  {
    question: "Which files can I share with someone who only needs to review the work?",
    answer: "Export SVG for the drawing, Markdown or filtered HTML for a schedule, and formatted HTML for a note. Check the plan and device details before sharing. Only survey JSON can be reopened in WatchDocs.",
  },
  {
    question: "Does WatchDocs save my drafts automatically?",
    answer: "Switching between tools keeps drafts in the current tab. Save each tool separately before a reload or before closing the tab. The local server needs no database or cloud account.",
  },
  {
    question: "Does Automation contact equipment or send notifications?",
    answer: "No. Simulate reports graph order across branches. It does not make requests, execute scripts, evaluate conditions or send messages. Save downloads a JSON snapshot for review.",
  },
]
