import { test } from "node:test"
import assert from "node:assert/strict"
import { readdirSync, readFileSync, statSync } from "node:fs"
import { marked } from "marked"
import pkg from "../package.json" with { type: "json" }

test("the README shows five distinct captures and the gallery indexes all 40", () => {
  const files = readdirSync("public/screenshots").filter((file) => file.endsWith(".png")).sort()
  assert.equal(files.length, 40)
  for (const file of files) assert.ok(file.endsWith(`-v${pkg.version}.png`), file)

  // Render first so the same checks cover Markdown images and raw HTML tables.
  const html = marked.parse(readFileSync("README.md", "utf8"))
  const showcased = []
  for (const [tag] of html.matchAll(/<img\b[^>]*>/gi)) {
    const source = tag.match(/\ssrc=(["'])(.*?)\1/i)?.[2]
    const description = tag.match(/\salt=(["'])(.*?)\1/i)?.[2]
    assert.ok(source?.startsWith("public/"), `Expected a local README image: ${tag}`)
    assert.ok(description?.trim(), `Missing description for ${source}`)
    assert.ok(statSync(source).isFile(), `Missing README image: ${source}`)
    if (source.startsWith("public/screenshots/")) {
      const filename = source.slice("public/screenshots/".length)
      assert.ok(files.includes(filename), `Unknown showcase capture: ${filename}`)
      showcased.push(filename)
    }
  }
  assert.equal(showcased.length, 5)
  assert.equal(new Set(showcased).size, showcased.length, "Duplicate showcase capture")

  const gallery = []
  marked.walkTokens(marked.lexer(readFileSync("docs/screenshots/README.md", "utf8")), (token) => {
    const prefix = "../../public/screenshots/"
    if (token.type !== "link" || !token.href.startsWith(prefix)) return
    assert.ok(token.text.trim(), `Missing description for ${token.href}`)
    gallery.push(token.href.slice(prefix.length))
  })
  assert.deepEqual(gallery.sort(), files)
})
