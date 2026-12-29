import { test, expect, type Page } from "@playwright/test"

const click = (page: Page, name: string) => page.getByRole("button", { name, exact: true }).click()
const result = (page: Page) => page.getByRole("status").filter({ hasText: "Simulation · graph order only" })

async function run(page: Page) {
  await click(page, "Simulate")
  await expect(result(page)).toContainText("Incoming Event → Status Check → Normalize → Return 200 → Write Events → Notify Ops")
}

test.beforeEach(async ({ page }) => {
  await page.goto("/")
  await click(page, "Automation")
  await expect(page.getByLabel("Node label")).toHaveValue("Incoming Event")
})

test("completed simulation survives tool navigation, other drafts and parent renders", async ({ page }) => {
  await run(page)
  for (const tool of ["Survey", "Notes", "Preview"]) {
    await click(page, tool)
    if (tool === "Notes") await page.getByLabel("Field notes").fill("Synthetic inspection note")
    if (tool === "Preview") await page.getByRole("textbox", { name: "Document source" }).fill("# Synthetic draft")
    await click(page, "Automation")
    await expect(result(page)).toContainText("Incoming Event → Status Check → Normalize")
  }
  await page.getByLabel("Node label").fill("Updated trigger")
  await expect(result(page)).toHaveCount(0)
  await click(page, "Simulate")
  await expect(result(page)).toContainText("Updated trigger → Status Check")
  await click(page, "Notes")
  await click(page, "Automation")
  await expect(result(page)).toContainText("Updated trigger → Status Check")
})

test("selection, view controls, export and unchanged fields preserve simulation", async ({ page }) => {
  await run(page)
  await page.getByLabel("Node label").fill("Incoming Event")
  await page.getByLabel("Locate node").selectOption("n2")
  await click(page, "Zoom in")
  await click(page, "Zoom out")
  await click(page, "Fit workflow")
  await click(page, "Toggle theme")
  const [download] = await Promise.all([page.waitForEvent("download"), click(page, "Save workflow snapshot")])
  await download.cancel()
  await expect(result(page)).toContainText("Incoming Event → Status Check")
  await click(page, "Close result")
  await click(page, "Survey")
  await click(page, "Automation")
  await expect(result(page)).toHaveCount(0)
})

for (const change of ["label", "config", "variables", "add", "delete", "link", "clear", "move"]) {
  test(`actual graph change invalidates simulation: ${change}`, async ({ page }) => {
    await run(page)
    if (change === "label") await page.getByLabel("Node label").fill("Changed trigger")
    if (change === "config") await page.getByLabel("Path", { exact: true }).fill("/synthetic")
    if (change === "variables") {
      await page.getByRole("tab", { name: "Variables", exact: true }).click()
      await page.getByLabel("Variable value").fill("synthetic")
    }
    if (change === "add") await page.getByRole("button", { name: /Manual Trigger/ }).click()
    if (change === "delete") {
      await page.getByRole("tab", { name: "Actions", exact: true }).click()
      await page.getByRole("tabpanel").getByRole("button", { name: "Delete node", exact: true }).click()
    }
    if (change === "link") {
      await page.getByRole("tab", { name: "Actions", exact: true }).click()
      await click(page, "Start connection from this node")
      await page.getByLabel("Locate node").selectOption("n6")
    }
    if (change === "clear") {
      page.once("dialog", d => d.accept())
      await click(page, "Clear workflow")
    }
    if (change === "move") {
      const node = page.locator('[data-node]').first()
      const box = (await node.boundingBox())!
      await page.mouse.move(box.x + 30, box.y + 25)
      await page.mouse.down()
      await page.mouse.move(box.x + 70, box.y + 40, { steps: 4 })
      await page.mouse.up()
    }
    await expect(result(page)).toHaveCount(0)
    if (change === "label") {
      await page.getByLabel("Node label").fill("Incoming Event")
      await expect(result(page)).toHaveCount(0)
    }
  })
}

test("simulation errors survive navigation and invalidate after graph changes", async ({ page }) => {
  page.once("dialog", d => d.accept())
  await click(page, "Clear workflow")
  await click(page, "Simulate")
  await expect(result(page)).toContainText("Add a trigger to start.")
  await click(page, "Survey")
  await click(page, "Automation")
  await expect(result(page)).toContainText("Add a trigger to start.")
  await page.getByRole("button", { name: /Manual Trigger/ }).click()
  await expect(result(page)).toHaveCount(0)
})
