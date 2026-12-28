import { test, expect, type Page } from "@playwright/test"
import { readFile, writeFile } from "node:fs/promises"
import { version } from "../package.json"
import demo from "../public/east-annex.json"

const button = (p: Page, name: string) => p.getByRole("button", { name, exact: true })
const click = async (p: Page, name: string) => button(p, name).click()
const shot = async (p: Page, name: string) => {
  if (!process.env.WATCHDOCS_CAPTURE) return
  if (!["save", "open", "export", "notes-export", "workflow-export"].includes(name)) {
    await expect(p.locator("[data-sonner-toast]")).toHaveCount(0, { timeout: 10000 })
  }
  await p.evaluate(() => document.fonts.ready)
  await p.screenshot({ path: `public/screenshots/${name}-v${version}.png`, animations: "disabled" })
}
async function getFile(p: Page, name: string) {
  const [download] = await Promise.all([p.waitForEvent("download"), click(p, name)])
  return readFile(await download.path(), "utf8")
}
const save = async (p: Page) => JSON.parse(await getFile(p, "Save"))
const canvas = (p: Page) => p.getByRole("region", { name: "Survey canvas" })
const projectFile = (p: Page) => p.locator('input[aria-label="Project file"]')
const jsonFile = (data: unknown) => ({
  name: "survey.json",
  mimeType: "application/json",
  buffer: Buffer.from(JSON.stringify(data)),
})
const errors: string[] = []
async function start(p: Page) {
  p.on("console", (m) => {
    if (["warning", "error"].includes(m.type())) errors.push(m.text())
  })
  p.on("pageerror", (e) => errors.push(e.message))
  await p.route("**/*", (r) => {
    const url = new URL(r.request().url())
    if (url.hostname === "127.0.0.1") return r.continue()
    errors.push("External request " + url.hostname)
    return r.abort()
  })
  await p.goto("/")
  await expect(p).toHaveTitle(`WatchDocs v${version} — Network diagrams and CCTV site surveys`)
  await expect(p.locator("[data-device]")).toHaveCount(5)
  await expect(p.locator("output")).not.toHaveText("100%")
  await p.evaluate(() => document.fonts.ready)
}
test.beforeEach(async ({ page }) => {
  errors.length = 0
  await start(page)
})
test.afterEach(() => expect(errors).toEqual([]))
async function readSvg(p: Page, xml: string, angled: boolean) {
  if (process.env.WATCHDOCS_CAPTURE) {
    await writeFile("docs/evidence/" + (angled ? "angled" : "survey") + ".svg", xml)
  }
  const parsed = await p.evaluate(async (source) => {
    const doc = new DOMParser().parseFromString(source, "image/svg+xml")
    const img = new Image()
    img.src = URL.createObjectURL(new Blob([source], { type: "image/svg+xml" }))
    await img.decode()
    const context = document.createElement("canvas")
    context.width = img.naturalWidth
    context.height = img.naturalHeight
    const ctx = context.getContext("2d")!
    ctx.drawImage(img, 0, 0)
    const data = ctx.getImageData(0, 0, context.width, context.height).data
    let filled = 0
    for (let i = 3; i < data.length; i += 4) if (data[i] > 200) filled++
    return {
      error: doc.querySelector("parsererror")?.textContent,
      filled,
      plan: doc.querySelector("image")?.getAttribute("href"),
      devices: doc.querySelectorAll("[data-device]").length,
      content: doc.documentElement.textContent,
      transform: doc.querySelector("image")?.parentElement?.getAttribute("transform"),
      path: doc.querySelector('[data-item="c4"] path')?.getAttribute("d"),
    }
  }, xml)
  expect(parsed.error).toBeUndefined()
  expect(parsed.plan).toBe(demo.canvas.backgroundImage.src)
  expect(parsed.filled).toBeGreaterThan(300000)
  expect(parsed.devices).toBe(5)
  expect(parsed.path).toBe("M464 134 L605 134 L605 448 L746 448")
  expect(parsed.content).toContain("C-01 → SW-01 / P08")
  expect(parsed.content).toContain("CAM-01 กล้องหน้าประตู")
  expect(parsed.content).toContain("Allow 2 m service loop.")
  expect(parsed.transform).toBe(angled ? "matrix(1 .22 -.46 .74 0 0)" : null)
}

test("exact project, plan and edits survive download and clean-profile import", async ({
  page,
  browser,
  baseURL,
}) => {
  await shot(page, "editor")
  const cam = page.locator("[data-device=cam1]")
  const loc = (await cam.boundingBox())!
  await page.mouse.move(loc.x + loc.width / 2, loc.y + 24)
  await page.mouse.down()
  await page.mouse.move(loc.x + loc.width / 2 + 42, loc.y + 44, { steps: 6 })
  await page.mouse.up()
  const field = page.getByLabel("Label", { exact: true })
  await expect(field).toHaveValue(demo.devices[0].label)
  await field.press("End")
  await field.pressSequentially(" & West")
  await expect(field).toBeFocused()
  await page.getByLabel("Device notes").fill("Bracket A\nCheck lens")
  await shot(page, "inspector")
  await click(page, "Zoom in")
  await click(page, "Plan")
  await page.getByRole("slider").press("ArrowLeft")
  await shot(page, "floor-plan")
  const raw = await getFile(page, "Save")
  const data = JSON.parse(raw)
  expect(data.canvas.backgroundImage).toEqual(demo.canvas.backgroundImage)
  expect(data.devices[0].x).toBeGreaterThan(demo.devices[0].x + 35)
  expect(data.devices[0].label).toBe(demo.devices[0].label + " & West")
  expect(data.canvas.zoom).toBeGreaterThan(1)
  expect(data.canvas.backgroundOpacity).toBeCloseTo(0.85)
  await expect(page.getByText("JSON download requested").first()).toBeVisible()
  await shot(page, "save")
  const other = await browser.newContext({ baseURL, viewport: { width: 1440, height: 900 } })
  const fresh = await other.newPage()
  await start(fresh)
  await expect(fresh.locator("[data-device=cam1]")).toHaveText(demo.devices[0].label)
  fresh.once("dialog", (d) => d.accept())
  const chooser = fresh.waitForEvent("filechooser")
  await click(fresh, "Open")
  await (
    await chooser
  ).setFiles({ name: "saved.json", mimeType: "application/json", buffer: Buffer.from(raw) })
  await expect(fresh.locator("[data-device=cam1]")).toHaveText(data.devices[0].label)
  await expect(fresh.getByText("Project opened")).toBeVisible()
  await shot(fresh, "open")
  const pixels = await fresh.locator("image").evaluate(async (el) => {
    const img = new Image()
    img.src = el.getAttribute("href")!
    await img.decode()
    const ctx = document.createElement("canvas").getContext("2d")!
    ctx.drawImage(img, 0, 0)
    return [img.width, img.height, ...ctx.getImageData(22, 22, 1, 1).data]
  })
  expect(pixels).toEqual([900, 600, 50, 77, 97, 255])
  expect(await save(fresh)).toEqual(data)
  expect(await getFile(fresh, "SVG")).toContain("&amp; West")
  await other.close()
})

test("preview is derived, read-only and both SVGs decode", async ({ page }) => {
  const before = await save(page)
  await readSvg(page, await getFile(page, "SVG"), false)
  await click(page, "2.5D")
  await expect(button(page, "Save")).toHaveCount(0)
  await expect(page.getByLabel("Project name")).toBeDisabled()
  const device = page.locator("[data-device=sw]")
  await expect(device).toHaveAttribute("transform", "translate(402.36 201.24)")
  await shot(page, "angled")
  await readSvg(page, await getFile(page, "SVG"), true)
  await shot(page, "export")
  await device.click()
  await page.keyboard.press("Delete")
  await click(page, "Zoom in")
  await click(page, "2D")
  expect(await save(page)).toEqual(before)
})

test("rejects invalid projects atomically and accepts v1 and empty", async ({ page }) => {
  const saved = await save(page)
  for (const bad of [
    { ...demo, version: "4" },
    {},
    { ...demo, devices: [] },
    { ...demo, devices: demo.devices.map((d) => ({ ...d, type: "unlisted" })) },
    {
      ...demo,
      canvas: {
        ...demo.canvas,
        backgroundImage: { width: 30, height: 20, src: "data:image/png;base64,QUJD" },
      },
    },
    { ...demo, canvas: { ...demo.canvas, backgroundImage: { ...demo.canvas.backgroundImage, width: 30 } } },
    { ...demo, connections: [...demo.connections, demo.connections[0]] },
  ]) {
    await projectFile(page).setInputFiles(jsonFile(bad))
    await expect(page.locator("main").getByRole("alert")).toContainText("kept")
    expect(await save(page)).toEqual(saved)
    await expect(page.locator("main").getByRole("alert")).toHaveCount(0)
  }
  await projectFile(page).setInputFiles({ ...jsonFile({}), buffer: Buffer.alloc(10485761) })
  await expect(page.locator("main").getByRole("alert")).toContainText("10 MiB")
  await projectFile(page).setInputFiles({ ...jsonFile({}), buffer: Buffer.from("{") })
  await expect(page.locator("main").getByRole("alert")).toContainText("Invalid JSON")
  await page.locator("[data-sonner-toast]").first().waitFor({ state: "hidden" })
  await shot(page, "import-error")
  expect(await save(page)).toEqual(saved)
  const v1 = JSON.parse(JSON.stringify(demo))
  delete v1.name
  delete v1.canvas.panLocked
  delete v1.canvas.backgroundImage
  v1.version = "1.0"
  page.once("dialog", (d) => d.dismiss())
  await projectFile(page).setInputFiles(jsonFile(v1))
  await expect(page.getByText("Reading file…")).toHaveCount(0)
  expect(await save(page)).toEqual(saved)
  page.once("dialog", (d) => d.accept())
  await projectFile(page).setInputFiles(jsonFile(v1))
  await expect(page.locator("image")).toHaveCount(0)
  const migrated = await save(page)
  expect(migrated.devices).toEqual(demo.devices)
  expect(migrated.version).toBe("2.0")
  page.once("dialog", (d) => d.accept())
  await click(page, "New survey")
  await expect(page.getByText("Blank survey")).toBeVisible()
  await expect(button(page, "SVG")).toBeDisabled()
  const empty = await save(page)
  expect(empty.devices).toEqual([])
  await shot(page, "empty")
  await click(page, "Plan")
  await page.locator('[aria-label="Floor plan file"]').setInputFiles({
    name: "plan.png",
    mimeType: "image/png",
    buffer: Buffer.from(demo.canvas.backgroundImage.src.split(",")[1], "base64"),
  })
  await expect(page.locator("image")).toHaveAttribute("href", demo.canvas.backgroundImage.src)
  page.once("dialog", (d) => d.accept())
  await projectFile(page).setInputFiles(jsonFile(empty))
  await expect(page.getByText("Blank survey")).toBeVisible()
})

test("find equipment and inspect the survey annotations without changing connections", async ({ page }) => {
  const search = page.getByRole("searchbox", { name: "Search equipment" })
  await search.fill("security")
  await expect(button(page, "PTZ Camera")).toBeVisible()
  await expect(button(page, "Router")).toHaveCount(0)
  await shot(page, "equipment-search")
  await click(page, "Objects")
  await page.getByRole("button", { name: /FIELD NOTE/ }).click()
  await expect(page.getByRole("textbox", { name: "Note", exact: true })).toHaveValue(demo.textBoxes[0].content)
  await shot(page, "plan-note")
  await click(page, "Objects")
  await page.getByRole("button", { name: /Controlled access/ }).click()
  await expect(page.getByLabel("Region name")).toHaveValue(demo.regions[0].name)
  await shot(page, "region")
  await click(page, "Connect")
  await page.getByLabel("Cable type").selectOption("fiber")
  await page.locator("[data-device=sw]").click()
  await expect(page.getByText("Choose destination")).toBeVisible()
  await shot(page, "connect")
  await page.keyboard.press("Escape")
  expect((await save(page)).connections).toEqual(demo.connections)
})

test("create, wire, route, annotate, hide and recover equipment", async ({ page }) => {
  page.once("dialog", (d) => d.accept())
  await click(page, "New survey")
  await click(page, "Router")
  await click(page, "Back to equipment")
  await click(page, "Switch")
  const nodes = page.locator("[data-device]")
  const positions = await nodes.evaluateAll((els) => els.map((el) => el.getAttribute("transform")))
  expect(positions[0]).not.toBe(positions[1])
  await click(page, "Connect")
  await page.getByLabel("Cable type").selectOption("fiber")
  await nodes.first().click()
  await nodes.last().click()
  await page.getByLabel("Routing").selectOption("curved")
  await page.getByLabel("Label", { exact: true }).fill("Optical / B")
  await page.getByLabel("Animate flow").check()
  await expect(page.locator("animateMotion")).toHaveCount(1)

  await canvas(page).focus()
  await page.keyboard.press("t")
  await canvas(page).click({ position: { x: 90, y: 110 } })
  await page.getByRole("textbox", { name: "Note", exact: true }).fill("First\nSecond")
  await click(page, "Region")
  await canvas(page).click({ position: { x: 100, y: 290 } })
  await page.getByLabel("Region name").fill("Closet")
  await nodes.first().click()
  await page.getByLabel("Visible").uncheck()
  await expect(nodes).toHaveCount(1)
  await click(page, "Objects")
  await page.getByText("Hidden", { exact: true }).click()
  await page.getByLabel("Visible").check()
  const data = await save(page)
  expect(data.devices).toHaveLength(2)
  expect(data.connections[0]).toMatchObject({
    label: "Optical / B",
    connectionType: "fiber",
    routingType: "curved",
    animated: true,
  })
  expect(data.textBoxes[0].content).toBe("First\nSecond")
  expect(data.regions[0].name).toBe("Closet")
  page.once("dialog", (d) => d.accept())
  await click(page, "Delete")
  expect((await save(page)).connections).toHaveLength(0)
})
test("Markdown, HTML and notes keep separate drafts and export real content", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"])
  await click(page, "Preview")
  const src = page.getByRole("textbox", { name: "Document source" })
  const rendered = page.getByRole("region", { name: "Rendered document" })
  await expect(rendered.getByRole("cell", { name: "กล้องหน้าประตู" })).toBeVisible()
  await shot(page, "markdown")
  const text = "# East Annex\n\n**CAM-01** กล้องหน้าประตู"
  await src.fill(text)
  await expect(rendered.locator("strong")).toHaveText("CAM-01")
  await click(page, "Increase font size")
  await expect(src).toHaveCSS("font-size", "15px")
  expect(await getFile(page, "Export")).toBe(text)
  await click(page, "Share source")
  await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toBe(text)
  await click(page, "HTML")
  await expect(rendered.getByRole("heading", { name: "Camera schedule" })).toBeVisible()
  await shot(page, "html")
  const html =
    '<article><h2>Handover</h2><strong>East</strong><button>Draft</button><a href="guide.pdf">Guide</a></article>'
  await src.fill(html)
  await expect(rendered.locator("h2")).toHaveText("Handover")
  await expect(rendered.locator("button,a[href]")).toHaveCount(0)
  const file = await getFile(page, "Export filtered HTML")
  expect(file).toContain("<strong>East</strong>")
  expect(file).not.toMatch(/button|guide.pdf/)
  await click(page, "Notes")
  const field = page.getByRole("textbox", { name: "Field notes" })
  await expect(field).toContainText("CAM-01")
  await shot(page, "notes")
  await field.locator("li").first().click()
  await page.keyboard.press("Home")
  await page.keyboard.press("Control+Shift+End")
  await click(page, "Numbered list")
  await expect(field.locator("ol li")).toHaveCount(3)
  const checklist = await getFile(page, "Save to Device")
  expect(checklist).toContain("<ol>")
  await expect(page.getByText("HTML download requested").first()).toBeVisible()
  await shot(page, "notes-export")
  page.once("dialog", (d) => d.accept())
  await click(page, "Clear note")
  await field.fill("Port 08 กล้อง")
  await field.press("Control+a")
  await click(page, "Bold")
  await expect(field.locator("b,strong")).toHaveText("Port 08 กล้อง")
  await click(page, "Increase font size")
  const note = await getFile(page, "Save to Device")
  expect(note).toMatch(/<(b|strong)>Port 08 กล้อง/)
  expect(note).toContain("17px")
  await click(page, "Share Note")
  await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toBe("Port 08 กล้อง")
  await click(page, "Preview")
  await expect(src).toHaveValue(html)
  await click(page, "Markdown")
  await expect(src).toHaveValue(text)
  await click(page, "Notes")
  await expect(field).toHaveText("Port 08 กล้อง")
  await field.fill("")
  await click(page, "Survey")
  await click(page, "Notes")
  await expect(field).toHaveText("")
})

test("automation simulation, configuration, duplicate, links and deletion", async ({ page }) => {
  await click(page, "Automation")
  await expect(page.getByLabel("Node label")).toHaveValue("Incoming Event")
  await shot(page, "workflow-config")
  await click(page, "Simulate")
  await expect(page.getByRole("status")).toContainText(
    "Incoming Event → Status Check → Normalize → Return 200 → Write Events → Notify Ops",
  )
  await shot(page, "simulation")
  await click(page, "Close result")
  await page.getByLabel("Node label").fill("Camera event")
  await page.getByLabel("Placeholder only", { exact: false }).fill("sample")
  await page.getByRole("tab", { name: "Variables" }).click()
  await click(page, "Add")
  await page.getByLabel("Variable name").last().fill("camera")
  await page.getByLabel("Variable value").last().fill("CAM-01")
  await shot(page, "variables")
  const snapshot = async () => JSON.parse(await getFile(page, "Save workflow snapshot"))
  const data = await snapshot()
  expect(data.nodes[0].config).not.toHaveProperty("secret")
  expect(data.nodes[0].variables[1]).toEqual({ name: "camera", value: "CAM-01" })
  await expect(page.getByText("Snapshot download requested").first()).toBeVisible()
  await shot(page, "workflow-export")
  await page.getByRole("tab", { name: "Actions" }).click()
  await page.getByLabel("Output connector", { exact: false }).first().click()
  await expect(page.getByLabel("Input connector", { exact: true }).nth(1)).toBeEnabled()
  await shot(page, "workflow-link")
  await page.keyboard.press("Escape")
  await expect(page.getByLabel("Input connector", { exact: true }).nth(1)).toBeDisabled()
  await click(page, "Duplicate node")
  await expect(page.locator("[data-node]")).toHaveCount(7)
  await page.getByLabel("Locate node").selectOption("n2")
  await page.getByLabel("Output connector", { exact: false }).nth(1).click()
  await page.getByLabel("Input connector", { exact: true }).nth(4).click()
  expect((await snapshot()).edges).toHaveLength(7)
  await page.getByLabel("Output connector", { exact: false }).nth(1).click()
  await page.locator("[data-node]").getByRole("button", { name: "Delete node" }).click()
  await expect(page.getByLabel("Input connector", { exact: true }).nth(1)).toBeDisabled()
  const after = await snapshot()
  expect(after.edges.every((e: { from: string; to: string }) => e.from !== "n2" && e.to !== "n2")).toBe(true)
  await click(page, "Fit workflow")
  await click(page, "Zoom in")
  await click(page, "Toggle pan lock")
  await expect(button(page, "Toggle pan lock")).toHaveAttribute("aria-pressed", "true")
  page.once("dialog", (d) => d.accept())
  await click(page, "Clear workflow")
  await click(page, "Simulate")
  await expect(page.getByRole("status")).toContainText("Add a trigger")
  await shot(page, "workflow-empty")
  await page.getByRole("button", { name: /Manual Trigger/ }).click()
  await expect(page.locator("[data-node]")).toHaveCount(1)
  await click(page, "Simulate")
  await expect(page.getByRole("status")).toContainText("Manual Trigger")
})

for (const width of [1440, 1280, 390, 320]) {
  test("keyboard, rendering and WCAG checks at " + width, async ({ page }) => {
    await page.setViewportSize({ width, height: width === 1440 ? 900 : width === 1280 ? 760 : 844 })
    await page.addScriptTag({ path: "node_modules/axe-core/axe.min.js" })
    const audit = async () => {
      const issues = await page.evaluate(async () => {
        const engine = (window as typeof window & { axe: typeof import("axe-core") }).axe
        const result = await engine.run(document, {
          runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"] },
        })
        return result.violations.map((v) => [v.id, v.nodes.map((n) => n.target + " " + n.failureSummary)])
      })
      expect(issues).toEqual([])
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width)
    }
    await click(page, "Fit")
    await audit()
    if (width !== 1440) await shot(page, "survey-" + width)
    if (width < 700) {
      await button(page, "Equipment").focus()
      await page.keyboard.press("Enter")
      await page.keyboard.press("Tab")
      const search = page.getByRole("searchbox")
      await expect(search).toBeFocused()
      await expect(search).toHaveCSS("outline-style", "solid")
      await page.keyboard.press("Escape")
      await expect(canvas(page)).toBeFocused()
      for (let n = 0; n < 5; n++) await page.keyboard.press("+")
      await shot(page, "zoom-" + width)
      await click(page, "Fit")
      await click(page, "Objects")
      await page.getByRole("button", { name: /CAM-01/ }).click()
      await page.getByLabel("Label", { exact: true }).fill("CAM-01 กล้องหน้าประตู")
      await shot(page, "inspector-" + width)
      await click(page, "Close panel")
    }
    await button(page, "2.5D").focus()
    await page.keyboard.press("Enter")
    await expect(button(page, "2.5D")).toHaveAttribute("aria-pressed", "true")
    await audit()
    if (width !== 1440) await shot(page, "angled-" + width)
    await click(page, "2D")
    await click(page, "Toggle theme")
    await expect(page.locator("html")).toHaveClass(/dark/)
    await audit()
    if (width === 1440) await shot(page, "dark")
    await click(page, "Toggle theme")
    for (const name of ["Preview", "HTML", "Notes", "Automation"]) {
      await click(page, name)
      if (name === "Automation") await click(page, "Simulate")
      if (name === "Preview" || name === "HTML")
        await expect(page.getByRole("region", { name: "Rendered document" })).toBeVisible()
      if (name === "Notes") await expect(page.getByLabel("Field notes")).toBeVisible()
      await audit()
      if (width === 390) await shot(page, name.toLowerCase() + "-390")
    }
  })
}

test("equipment locks, plan grid, object index, keyboard pan tools and reload", async ({ page }) => {
  await click(page, "Objects")
  await shot(page, "objects")
  await page.getByRole("button", { name: /C-01 →/ }).click()
  await page.getByLabel("Animate flow").check()
  await page.getByLabel("Routing").selectOption("curved")
  await shot(page, "cables")
  await page.locator("[data-device=cam2]").click()
  await page.getByLabel("Lock dragging").check()
  const device = page.locator("[data-device=cam2]")
  const pos = (await device.boundingBox())!
  await page.mouse.move(pos.x + 20, pos.y + 25)
  await page.mouse.down()
  await page.mouse.move(pos.x + 60, pos.y + 50, { steps: 4 })
  await page.mouse.up()
  expect((await save(page)).devices[3]).toEqual({ ...demo.devices[3], locked: true })
  await click(page, "Grid")
  await click(page, "Snap")
  await click(page, "Lock pan")
  const before = await save(page)
  expect(before.canvas).toMatchObject({ gridEnabled: false, snapToGrid: true, panLocked: true })
  await canvas(page).focus()
  await page.keyboard.press("h")
  await expect(button(page, "Pan")).toHaveAttribute("aria-pressed", "true")
  await click(page, "Lock pan")
  const rect = (await canvas(page).boundingBox())!
  await page.mouse.move(rect.x + 44, rect.y + 44)
  await page.mouse.down()
  await page.mouse.move(rect.x + 104, rect.y + 64, { steps: 4 })
  await page.mouse.up()
  expect((await save(page)).canvas.panOffset.x).toBeCloseTo(before.canvas.panOffset.x + 60)
  page.once("dialog", (d) => d.accept())
  await page.reload()
  await expect(page.locator("[data-device]")).toHaveCount(5)
  await expect(page.locator("output")).not.toHaveText("100%")
  const clean = await save(page)
  expect(clean.devices).toEqual(demo.devices)
  expect(clean.connections).toEqual(demo.connections)
})

test("the field guide, structured answers and crawler files agree", async ({ page, request }) => {
  const base = process.env.WATCHDOCS_SITE_URL?.trim().replace(/\/$/, "")
  const scope = base ? "index, follow" : "noindex, nofollow"
  const robots = await request.get("/robots.txt")
  expect(robots.ok()).toBe(true)
  const rules = await robots.text()
  expect(rules).toContain(base ? "Allow: /" : "Disallow: /")
  const sitemap = await request.get("/sitemap.xml")
  if (base) {
    expect(rules).toContain(`Sitemap: ${base}/sitemap.xml`)
    expect(sitemap.ok()).toBe(true)
    const xml = await sitemap.text()
    expect(xml).toContain(`<loc>${base}/</loc>`)
    expect(xml).toContain(`<loc>${base}/guide</loc>`)
  } else {
    expect(rules).not.toContain("Sitemap:")
    expect(sitemap.status()).toBe(404)
  }
  const checkMetadata = async (path: string) => {
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", scope)
    const canonical = page.locator('link[rel="canonical"]')
    const card = page.locator('meta[property="og:image"]')
    if (base) {
      await expect(canonical).toHaveAttribute("href", base + path)
      await expect(card).toHaveAttribute("content", `${base}/branding/social-preview-v${version}.png`)
    } else {
      await expect(canonical).toHaveCount(0)
      await expect(card).toHaveCount(0)
    }
  }
  await checkMetadata("/")
  await page.goto("/guide")
  await checkMetadata("/guide")
  const data = await page.locator('script[type="application/ld+json"]').evaluateAll((tags) =>
    tags.map((tag) => JSON.parse(tag.textContent!)),
  )
  expect(data.find((item) => item["@type"] === "SoftwareApplication").softwareVersion).toBe(version)
  const entries = data.find((item) => item["@type"] === "FAQPage").mainEntity
  expect(entries.length).toBeGreaterThan(0)
  const llms = await request.get("/llms.txt")
  expect(llms.headers()["content-type"]).toContain("text/plain")
  const reference = await llms.text()
  for (const entry of entries) {
    await expect(page.getByRole("heading", { name: entry.name, exact: true })).toBeVisible()
    await expect(page.getByText(entry.acceptedAnswer.text, { exact: true })).toBeVisible()
    expect(reference).toContain(entry.acceptedAnswer.text)
  }
  for (const width of [1280, 390, 320]) {
    await page.setViewportSize({ width, height: 844 })
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width)
  }
})

test("mixed paragraph alignment survives reopening the HTML note", async ({ page, context }) => {
  await click(page, "Notes")
  const field = page.getByLabel("Field notes")
  const paragraphs = field.locator("p")
  const alignment = ["left", "center", "right"]
  for (const [i, direction] of alignment.entries()) {
    await paragraphs.nth(i).click()
    await click(page, "Align " + direction)
  }
  const reopened = await context.newPage()
  await reopened.setContent(await getFile(page, "Save to Device"))
  const styles = (p: Page) => p.locator("p").evaluateAll(nodes => nodes.map(n => getComputedStyle(n).textAlign))
  expect(await styles(reopened)).toEqual(alignment)
  await expect(reopened.locator("b")).toContainText("CAM-01 กล้องหน้าประตู")
  await expect(reopened.locator("li")).toHaveCount(3)
  await expect(field.locator("h2")).toHaveCSS("text-align", "left")
  for (const [i, direction] of alignment.entries()) {
    await expect(paragraphs.nth(i)).toHaveCSS("text-align", direction)
  }
})

test("survey note wraps inside padding in the editor and SVG", async ({ page }) => {
  await click(page, "Objects")
  await page.getByRole("button", { name: /FIELD NOTE/ }).click()
  const content = "Check cable routing before handover ตรวจสอบสายกล้องหน้าประตู\n\n" + "CAM01".repeat(9)
  await page.getByRole("textbox", { name: "Note", exact: true }).fill(content)
  const resize = async (name: string, value: number) => {
    const control = page.getByRole("spinbutton", { name, exact: true })
    await control.fill(String(value))
    await control.press("Enter")
  }
  await resize("Height", 420)
  const spans = page.locator('[data-item="note"] tspan')
  for (const [width, size] of [[228, 15], [160, 19]]) {
    await resize("Width", width)
    await resize("Font size", size)
    await click(page, "Zoom in")
    const lines = await spans.allTextContents()
    expect(lines.length).toBeGreaterThan(3)
    expect(lines.join("").replaceAll(" ", "")).toBe(content.replace(/\s/g, ""))
    expect(lines).toContain("")
    const boxes = await spans.evaluateAll(nodes => nodes.map(n => {
      const { x, y, width, height } = (n as SVGGraphicsElement).getBBox()
      return [x, y, x + width, y + height]
    }))
    for (const [x, y, right, bottom] of boxes) {
      if (!right) continue
      expect(x).toBeGreaterThanOrEqual(11)
      expect(y).toBeGreaterThanOrEqual(0)
      expect(right).toBeLessThanOrEqual(width - 11)
      expect(bottom).toBeLessThanOrEqual(420)
    }
    const svg = await getFile(page, "SVG")
    expect(await page.evaluate(xml => Array.from(new DOMParser().parseFromString(xml, "image/svg+xml")
      .querySelectorAll("tspan"), n => n.textContent), svg)).toEqual(lines)
  }
  await resize("Height", 52)
  await expect(spans).toHaveCount(1)
  await expect(spans.first()).toHaveText(/…$/)
  expect((await save(page)).textBoxes[0].content).toBe(content)
})

test("HTML export keeps table spans and list numbering while filtering links and CSS", async ({ page }) => {
  await click(page, "Preview")
  await click(page, "HTML")
  await page.getByRole("textbox", { name: "Document source" }).fill(
    '<table><tr><td colspan="2" rowspan="3" align="right">Port</td></tr></table>' +
    '<ol start="7"><li style="color:red"><a href="local.pdf">Camera</a></li></ol>',
  )
  const html = await getFile(page, "Export filtered HTML")
  for (const attr of ['colspan="2"', 'rowspan="3"', 'align="right"', 'start="7"']) expect(html).toContain(attr)
  expect(html).not.toMatch(/style=|href=/)
})

test("rotated equipment fits the viewport and exported SVG in both views", async ({ page, context }) => {
  const device = { ...demo.devices[0], x: 0, y: 0, width: 500, height: 12, rotation: 90 }
  const project = { ...demo, devices: [device], connections: [], regions: [], textBoxes: [],
    flowAnimations: [], canvas: { ...demo.canvas, backgroundImage: null } }
  page.once("dialog", d => d.accept())
  await projectFile(page).setInputFiles(jsonFile(project))
  await expect(page.getByText("Project opened")).toBeVisible()
  const exported = await context.newPage()
  async function corners(p: Page) {
    const result = await p.locator("[data-device] > g > rect").evaluateAll(rects => {
      const svg = rects[0].closest("svg")!
      const viewport = svg.getBoundingClientRect()
      return rects.flatMap(node => {
        const rect = node as SVGRectElement
        const { x, y, width, height } = rect.getBBox()
        return [x, x + width].flatMap(u => [y, y + height].map(v => {
          const pt = new DOMPoint(u, v).matrixTransform(rect.getScreenCTM()!)
          return Math.min(pt.x - viewport.left, viewport.right - pt.x, pt.y - viewport.top, viewport.bottom - pt.y)
        }))
      })
    })
    expect(Math.min(...result)).toBeGreaterThan(0)
  }
  for (const angled of [false, true]) {
    if (angled) await click(page, "2.5D")
    await click(page, "Zoom in")
    await click(page, "Fit")
    await corners(page)
    await exported.setContent(await getFile(page, "SVG"))
    await expect(exported.locator("[data-device] > g")).toHaveAttribute("transform", "rotate(90)")
    await corners(exported)
  }
  await click(page, "2D")
  expect((await save(page)).devices).toEqual([device])
})

test("a hidden-only survey keeps editable JSON without offering an empty SVG", async ({ page }) => {
  const hidden = { ...demo.devices[0], visible: false }
  const project = { ...demo, devices: [hidden], connections: [], regions: [], textBoxes: [],
    flowAnimations: [], canvas: { ...demo.canvas, backgroundImage: null } }
  page.once("dialog", d => d.accept())
  await projectFile(page).setInputFiles(jsonFile(project))
  await expect(page.getByText("Project opened")).toBeVisible()
  await expect(button(page, "SVG")).toBeDisabled()
  expect((await save(page)).devices).toEqual([hidden])
  await click(page, "Objects")
  await page.getByText("Hidden", { exact: true }).click()
  await page.getByLabel("Visible").check()
  await click(page, "Fit")
  await expect(button(page, "SVG")).toBeEnabled()
  await expect(page.locator("[data-device]")).toHaveCount(1)
})
