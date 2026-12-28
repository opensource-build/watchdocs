import { description, faq, origin, repository } from "@/lib/discovery"

export const dynamic = "force-static"

export function GET() {
  const base = origin ?? ""
  const text = [
    "# WatchDocs",
    "> " + description,
    "## Resources",
    [
      `- [Field guide and FAQ](${base}/guide)`,
      `- [Source and feature tour](${repository})`,
      `- [Synthetic East Annex survey](${base}/east-annex.json)`,
    ].join("\n"),
    "## Questions and answers",
    ...faq.map(({ question, answer }) => `### ${question}\n\n${answer}`),
  ]
  return new Response(text.join("\n\n") + "\n", {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  })
}
