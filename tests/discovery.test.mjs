import { test } from "node:test"
import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import pkg from "../package.json" with { type: "json" }
import { pageMetadata, pages, publicOrigin, software } from "../lib/discovery.ts"

test("indexing is opt-in and requires an HTTPS origin", () => {
  assert.equal(publicOrigin("  "), undefined)
  for (const bad of ["bad", "http://example.org", "https://example.org/path", "https://example.org/?q=x", "https://example.org/#top", "https://user@example.org"]) {
    assert.throws(() => publicOrigin(bad))
  }
  assert.equal(publicOrigin("https://example.org/"), "https://example.org")
})

test("private pages omit public URLs and public pages have unique canonicals and a real social card", () => {
  const base = "https://watchdocs.test"
  for (const path of pages) {
    const draft = pageMetadata(path, "")
    assert.equal(draft.robots.index, false)
    assert.equal(draft.alternates, undefined)
    assert.equal(draft.openGraph.images, undefined)
    const live = pageMetadata(path, base)
    assert.equal(live.robots.index, true)
    assert.equal(live.alternates.canonical, base + path)
    assert.equal(live.openGraph.url, base + path)
    assert.equal(live.twitter.card, "summary_large_image")
    const [image] = live.openGraph.images
    const png = readFileSync("public" + new globalThis.URL(image.url).pathname)
    assert.equal(png.readUInt32BE(16), 1280)
    assert.equal(png.readUInt32BE(20), 640)
    assert.ok(png.length < 1000000)
  }
  assert.equal(software.softwareVersion, pkg.version)
})
