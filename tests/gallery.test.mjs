import { test } from "node:test"
import assert from "node:assert/strict"
import { readdirSync, readFileSync } from "node:fs"
import { marked } from "marked"
import pkg from "../package.json" with { type: "json" }

test("the feature tour and index cover every versioned screenshot exactly once", () => {
  const files = readdirSync("public/screenshots").filter((file) => file.endsWith(".png")).sort()
  assert.ok(files.length > 0)
  for (const file of files) assert.ok(file.endsWith(`-v${pkg.version}.png`), file)

  function references(doc, type, prefix) {
    const names = []
    marked.walkTokens(marked.lexer(readFileSync(doc, "utf8")), (token) => {
      if (token.type !== type || !token.href.startsWith(prefix)) return
      assert.ok(token.text.trim(), `Missing description for ${token.href}`)
      names.push(token.href.slice(prefix.length))
    })
    return names.sort()
  }

  assert.deepEqual(references("README.md", "image", "public/screenshots/"), files)
  assert.deepEqual(references("docs/screenshots/README.md", "link", "../../public/screenshots/"), files)
})
