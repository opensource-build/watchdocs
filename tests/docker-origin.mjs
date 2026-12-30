// Explicit integration suite: node --test tests/docker-origin.mjs
// Requires Docker/Compose. Uses disposable images and containers without network
// access, published ports or mounts. WATCHDOCS_BUILD_CA optionally supplies a PEM.
import { test } from "node:test"
import assert from "node:assert/strict"
import { spawn } from "node:child_process"
import { mkdir, writeFile } from "node:fs/promises"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { setTimeout as sleep } from "node:timers/promises"
import process from "node:process"
import pkg from "../package.json" with { type: "json" }

const origin = "https://watchdocs.test:8443"
const runId = `watchdocs-origin-${process.pid}-${Date.now()}`
const artifacts = process.env.WATCHDOCS_DOCKER_RESULTS || join(tmpdir(), runId)
const dockerEnv = { ...process.env, BUILDX_CONFIG: process.env.BUILDX_CONFIG || join(artifacts, "buildx") }

async function docker(args, { env = dockerEnv, log } = {}) {
  const child = spawn("docker", args, { env, stdio: ["ignore", "pipe", "pipe"] })
  let stdout = "", stderr = ""
  child.stdout.on("data", data => { stdout += data })
  child.stderr.on("data", data => { stderr += data })
  const status = await new Promise((resolve, reject) => {
    child.on("error", reject)
    child.on("close", resolve)
  })
  if (log) await writeFile(join(artifacts, log), stdout + stderr)
  return { status, stdout, stderr }
}

async function ok(args, options) {
  const response = await docker(args, options)
  assert.equal(response.status, 0, `docker ${args.join(" ")}\n${response.stderr.slice(-8000)}`)
  return response.stdout.trim()
}

function tags(html, name) {
  return [...html.matchAll(new RegExp(`<${name}\\b([^>]*)>`, "gi"))].map(([, attrs]) =>
    Object.fromEntries([...attrs.matchAll(/([\w:-]+)="([^"]*)"/g)].map(([, key, value]) => [key, value])),
  )
}

async function requests(container, paths) {
  const script = `
    const paths = ${JSON.stringify(paths)};
    const rows = [];
    for (const path of paths) {
      const res = await fetch('http://127.0.0.1:3355' + path);
      rows.push({ path, status: res.status, body: await res.text() });
    }
    console.log(JSON.stringify(rows));
  `
  return JSON.parse(await ok(["exec", container, "node", "--input-type=module", "-e", script]))
}

async function verifyContainer(image, base, runtimeValue, t) {
  const id = await ok([
    "run", "--detach", "--network", "none", "--cap-drop", "ALL",
    "--security-opt", "no-new-privileges", "--label", `watchdocs.test=${runId}`,
    "--health-interval", "1s", "--health-start-period", "1s",
    "--env", `WATCHDOCS_SITE_URL=${runtimeValue}`, image,
  ])
  t.after(() => ok(["rm", "--force", id]))
  let state
  for (let i = 0; i < 90; i++) {
    state = JSON.parse(await ok(["inspect", id]))[0]
    if (state.State.Health.Status === "healthy" || !state.State.Running) break
    await sleep(500)
  }
  assert.equal(state.State.Health.Status, "healthy", await ok(["logs", id]))
  assert.equal(state.HostConfig.NetworkMode, "none")
  assert.deepEqual(state.HostConfig.PortBindings || {}, {})
  assert.deepEqual(state.Mounts, [])
  assert.equal(state.Config.User, "nextjs")
  assert.equal(await ok(["exec", id, "id", "-u"]), "1001")
  assert.equal((await ok(["exec", id, "node", "-p", "process.versions.node"])).split(".")[0], "24")
  assert.equal(await ok(["exec", id, "sh", "-c", "test ! -e /run/secrets/build_ca && test ! -e /app/AGENTS.md && test ! -e /app/HANDOFF.md && test ! -e /app/.env"]), "")
  const rows = await requests(id, ["/", "/guide", "/robots.txt", "/sitemap.xml", "/llms.txt", "/manifest.json"])
  for (const path of ["/", "/guide"]) {
    const response = rows.find(row => row.path === path)
    assert.equal(response.status, 200)
    const meta = tags(response.body, "meta")
    const links = tags(response.body, "link")
    const byName = name => meta.find(tag => tag.name === name)?.content
    const byProperty = property => meta.find(tag => tag.property === property)?.content
    assert.equal(byName("robots"), base ? "index, follow" : "noindex, nofollow")
    assert.equal(links.find(tag => tag.rel === "canonical")?.href, base ? base + path : undefined)
    assert.equal(byProperty("og:url"), base ? base + path : undefined)
    const artwork = base ? `${base}/branding/social-preview-v${pkg.version}.png` : undefined
    assert.equal(byProperty("og:image"), artwork)
    assert.equal(byName("twitter:image"), artwork)
    assert.equal(byName("twitter:card"), base ? "summary_large_image" : "summary")
    assert.ok(byName("description"))
    assert.match(response.body, /<title>[^<]*WatchDocs/)
    if (path === "/") assert.ok(response.body.includes(`WatchDocs v${pkg.version}`))
    const schemas = [...response.body.matchAll(/<script[^>]+type="application\/ld\+json"[^>]*>([^<]+)<\/script>/g)]
      .map(([, text]) => JSON.parse(text))
    const software = schemas.find(schema => schema["@type"] === "SoftwareApplication")
    assert.equal(software.softwareVersion, "2.0.0")
    assert.equal(software.url, base ? base + "/" : undefined)
  }
  const robots = rows.find(row => row.path === "/robots.txt")
  assert.equal(robots.status, 200)
  assert.match(robots.body, base ? /Allow: \/\n/ : /Disallow: \/\n/)
  assert.equal(robots.body.includes("Sitemap:"), !!base)
  if (base) assert.ok(robots.body.includes(`Sitemap: ${base}/sitemap.xml`))
  const sitemap = rows.find(row => row.path === "/sitemap.xml")
  assert.equal(sitemap.status, base ? 200 : 404)
  if (base) assert.deepEqual([...sitemap.body.matchAll(/<loc>([^<]+)<\/loc>/g)].map(([, url]) => url), [base + "/", base + "/guide"])
  const reference = rows.find(row => row.path === "/llms.txt")
  assert.equal(reference.status, 200)
  assert.ok(reference.body.includes(`(${base || ""}/guide)`))
  assert.equal(rows.find(row => row.path === "/manifest.json").status, 200)
  await writeFile(join(artifacts, `${base ? "public" : "private"}-responses.json`), JSON.stringify(rows, null, 2))
}

test("Compose forwards an optional build origin without setting it at runtime", async () => {
  await mkdir(artifacts, { recursive: true })
  for (const value of [undefined, "", origin + "/", "http://watchdocs.test", "not-a-url"]) {
    const env = { ...dockerEnv }
    delete env.WATCHDOCS_SITE_URL
    if (value !== undefined) env.WATCHDOCS_SITE_URL = value
    const config = JSON.parse(await ok(["compose", "--env-file", "/dev/null", "-f", "docker-compose.yml", "config", "--format", "json"], { env }))
    const service = config.services.watchdocs
    assert.equal(service.build.args?.WATCHDOCS_SITE_URL, value || "")
    assert.equal(service.environment.WATCHDOCS_SITE_URL, undefined)
    assert.equal(service.image, "watchdocs:2.0.0")
    assert.equal(config.networks["watchdocs-net"].external, true)
  }
})

test("Docker bakes private/public origins and rejects invalid values on rootless Docker", { timeout: 900000 }, async t => {
  await mkdir(artifacts, { recursive: true })
  const security = JSON.parse(await ok(["info", "--format", "{{json .SecurityOptions}}"] ))
  assert.ok(security.includes("name=rootless"), "This suite requires a rootless daemon")
  const baseArgs = ["build", "--progress=plain"]
  if (process.env.WATCHDOCS_BUILD_CA) baseArgs.push("--secret", `id=build_ca,src=${process.env.WATCHDOCS_BUILD_CA}`)
  const images = []
  t.after(async () => {
    for (const image of images) await ok(["image", "rm", image])
  })
  for (const [name, value] of [["unset", undefined], ["empty", ""], ["public", origin + "/"], ["private-again", undefined]]) {
    await t.test(name, async child => {
      const image = `${runId}:${name}`
      const args = [...baseArgs, "--tag", image]
      if (value !== undefined) args.push("--build-arg", `WATCHDOCS_SITE_URL=${value}`)
      args.push(".")
      await ok(args, { log: `${name}-build.log` })
      images.push(image)
      const config = JSON.parse(await ok(["image", "inspect", image]))[0].Config
      assert.ok(!config.Env.some(entry => entry.startsWith("WATCHDOCS_SITE_URL=")))
      // Opposite runtime settings must not change the statically built policy.
      await verifyContainer(image, value ? origin : undefined, value ? "not-a-url" : origin, child)
    })
  }
  for (const value of ["http://watchdocs.test", "https://watchdocs.test/path", "not-a-url"]) {
    await t.test(`reject ${value}`, async () => {
      const response = await docker([...baseArgs, "--build-arg", `WATCHDOCS_SITE_URL=${value}`, "."], { log: `invalid-${value.startsWith("http:") ? "http" : value.startsWith("https:") ? "path" : "malformed"}-build.log` })
      assert.notEqual(response.status, 0, "Invalid origin unexpectedly built successfully")
      assert.match(response.stderr + response.stdout, /WATCHDOCS_SITE_URL|Invalid URL/)
    })
  }
})
