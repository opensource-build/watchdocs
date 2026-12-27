// Run with both checkouts already serving production builds on loopback.
import { chromium } from "@playwright/test"
import { readFileSync } from "node:fs"
import { Buffer } from "node:buffer"
import process from "node:process"

const survey = JSON.parse(readFileSync("public/east-annex.json", "utf8"))
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH })
const rows = []
for (let run = 1; run <= 5; run++) {
  for (const base of run % 2 ? [true, false] : [false, true]) {
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
    const url = "http://127.0.0.1:" + (base ? 3356 : 3362)
    await page.route("**/*", (r) =>
      r
        .request()
        .url()
        .startsWith(url + "/")
        ? r.continue()
        : r.abort(),
    )
    await page.goto(url)
    await page.evaluate(() => globalThis.document.fonts.ready)
    await page.waitForTimeout(400)
    const load = await page.evaluate(() => [
      globalThis.performance.getEntriesByType("navigation")[0].loadEventEnd,
      globalThis.performance.getEntriesByType("resource").reduce((n, r) => n + r.transferSize, 0),
    ])
    if (base) {
      await page.getByRole("button", { name: "Playground Diagram", exact: true }).click()
      await page.locator("input[type=file]").setInputFiles({
        name: "plan.png",
        mimeType: "image/png",
        buffer: Buffer.from(survey.canvas.backgroundImage.src.split(",")[1], "base64"),
      })
      await page.locator("img[alt=Background]").evaluate((img) => img.decode())
    }
    const equipment = page.locator(base ? "[data-device=d2]" : "[data-device=sw]")
    const box = await equipment.boundingBox()
    const x = box.x + box.width / 2,
      y = box.y + 24
    await page.mouse.move(x, y)
    const clock = () => page.evaluate(() => globalThis.performance.now())
    const painted = () =>
      page.evaluate(
        () =>
          new Promise((resolve) =>
            globalThis.requestAnimationFrame(() =>
              globalThis.requestAnimationFrame(() => resolve(globalThis.performance.now())),
            ),
          ),
      )
    const start = await clock()
    await page.mouse.down()
    await page.mouse.move(x + 68, y + 38, { steps: 12 })
    await page.mouse.up()
    const drag = (await painted()) - start
    const delta = (await equipment.boundingBox()).x - box.x
    if(delta<30)throw Error("Pointer missed switch")
    const zoom = page.locator(base ? 'button:visible:has(svg.lucide-zoom-in)' : '[aria-label="Zoom in"]')
    const begin = await clock()
    await zoom.click({timeout:5000})
    const zoomTime = (await painted()) - begin
    if ((await equipment.boundingBox()).width<=box.width)throw Error("Zoom did not enlarge equipment")
    rows.push({
      run,
      revision: base ? "baseline" : "candidate",
      loadMs: Math.round(load[0]),
      resourceBytes: load[1],
      dragMs: Math.round(drag),
      movedPx: Math.round(delta),
      zoomMs: Math.round(zoomTime),
    })
    await page.close()
  }
}
await browser.close()
process.stdout.write(JSON.stringify(rows, null, 2) + "\n")
