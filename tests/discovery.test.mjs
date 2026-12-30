import { test } from "node:test"
import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import pkg from "../package.json" with { type: "json" }
import { pageMetadata, pages, publicOrigin, software } from "../lib/discovery.ts"

test("indexing stays private for unset, empty and whitespace origins", () => {
  for (const value of [undefined, "", " ", "\t\n"]) assert.equal(publicOrigin(value), undefined)
})

test("public origins preserve explicit HTTPS ports and normalize a trailing slash", () => {
  for (const [value, expected] of [
    ["https://example.org", "https://example.org"],
    ["https://example.org/", "https://example.org"],
    ["  https://example.org/  ", "https://example.org"],
    ["https://example.org:8443/", "https://example.org:8443"],
    ["https://[::1]:8443/", "https://[::1]:8443"],
  ]) assert.equal(publicOrigin(value), expected)
})

test("invalid origins fail closed rather than enabling indexing", () => {
  for (const value of [
    "bad", "example.org", "//example.org", "http://example.org", "ftp://example.org",
    "https://example.org/path", "https://example.org/?q=x", "https://example.org/#top",
    "https://user@example.org", "https://user:password@example.org",
    "https://example.org?", "https://example.org#", "https://EXAMPLE.org",
    "https://example.org:443", "https://example.org/../", "https://example.org//",
  ]) assert.throws(() => publicOrigin(value), `Unexpectedly accepted ${value}`)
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
