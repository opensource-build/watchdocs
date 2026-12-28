import type { Project } from "@/lib/project"

export const noteFont = "Arial, Noto Sans Thai, sans-serif"
const words = new Intl.Segmenter("th", { granularity: "word" })
const characters = new Intl.Segmenter("th", { granularity: "grapheme" })

// Work in drawing units so zoom and the exported viewBox use identical line breaks.
export function noteLines(note: Project["textBoxes"][number]) {
  const { width, height, padding, fontSize, content } = note
  const available = width - 2 * padding
  const limit = Math.floor((height - 2 * padding) / (fontSize * 1.3))
  if (available <= 0 || limit < 1) return []
  const ctx = document.createElement("canvas").getContext("2d")
  if (!ctx) return []
  ctx.font = fontSize + "px " + noteFont
  const fits = (s: string) => ctx.measureText(s).width <= available
  const lines: string[] = []
  function truncate() {
    const last = lines.pop() ?? ""
    const units = Array.from(characters.segment(last.trimEnd()), part => part.segment)
    while (units.length && !fits(units.join("") + "…")) units.pop()
    if (fits("…")) lines.push(units.join("") + "…")
    return lines
  }
  for (const paragraph of content.split(/\r\n?|\n/)) {
    if (lines.length === limit) return truncate()
    let line = ""
    for (const { segment } of words.segment(paragraph.replaceAll("\t", "    "))) {
      if (fits(line + segment)) {
        line += segment
        continue
      }
      if (!segment.trim()) continue
      if (line) {
        lines.push(line.trimEnd())
        if (lines.length === limit) return truncate()
        line = ""
      }
      if (fits(segment)) {
        line = segment
        continue
      }
      // Split oversized identifiers only between complete graphemes.
      for (const { segment: unit } of characters.segment(segment)) {
        if (!fits(line + unit)) {
          if (!fits(unit)) {
            lines.push(line)
            return truncate()
          }
          lines.push(line)
          if (lines.length === limit) return truncate()
          line = ""
        }
        line += unit
      }
    }
    lines.push(line)
  }
  return lines
}
