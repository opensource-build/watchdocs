import { test, expect, type Page } from "@playwright/test"
import demo from "../public/east-annex.json"

const button = (page: Page, name: string) => page.getByRole("button", { name, exact: true })
const click = (page: Page, name: string) => button(page, name).click()
const projectFile = (page: Page) => page.getByLabel("Project file")
const project = {
  name: "survey.json",
  mimeType: "application/json",
  buffer: Buffer.from(JSON.stringify(demo)),
}

async function warnsBeforeLeaving(page: Page) {
  return page.evaluate(() => {
    const event = new Event("beforeunload", { cancelable: true })
    window.dispatchEvent(event)
    return event.defaultPrevented
  })
}

test.beforeEach(async ({ page }) => {
  await page.goto("/")
  await expect(page.locator("[data-device]")).toHaveCount(5)
})

test("clean navigation and UI-only automation controls do not warn", async ({ page }) => {
  expect(await warnsBeforeLeaving(page)).toBe(false)
  await page.setViewportSize({ width: 390, height: 844 })
  await expect.poll(() => warnsBeforeLeaving(page)).toBe(false)
  await click(page, "Preview")
  await click(page, "Increase font size")
  const [download] = await Promise.all([page.waitForEvent("download"), click(page, "Export")])
  await download.cancel()
  await expect.poll(() => warnsBeforeLeaving(page)).toBe(false)
  await click(page, "Notes")
  await click(page, "Survey")
  await click(page, "2.5D")
  await expect.poll(() => warnsBeforeLeaving(page)).toBe(false)
  await click(page, "2D")
  await click(page, "Automation")
  await page.getByLabel("Locate node").selectOption("n2")
  await expect.poll(() => warnsBeforeLeaving(page)).toBe(false)
})

test("survey view changes that are saved to the project mark the session unsaved", async ({ page }) => {
  await click(page, "Zoom in")
  await expect.poll(() => warnsBeforeLeaving(page)).toBe(true)
})

test("note formatting that changes its export marks the session unsaved", async ({ page }) => {
  await click(page, "Notes")
  await click(page, "Increase font size")
  await expect.poll(() => warnsBeforeLeaving(page)).toBe(true)
})

test("cancelled survey replacement stays clean", async ({ page }) => {
  page.once("dialog", (dialog) => dialog.dismiss())
  await click(page, "New survey")
  await expect.poll(() => warnsBeforeLeaving(page)).toBe(false)

  page.once("dialog", (dialog) => dialog.dismiss())
  await projectFile(page).setInputFiles(project)
  await expect(page.getByText("Reading file…")).toHaveCount(0)
  await expect.poll(() => warnsBeforeLeaving(page)).toBe(false)
})

test("accepted blank survey replacement marks the session unsaved", async ({ page }) => {
  page.once("dialog", (dialog) => dialog.accept())
  await click(page, "New survey")
  await expect(page.getByText("Blank survey")).toBeVisible()
  await expect.poll(() => warnsBeforeLeaving(page)).toBe(true)
})

test("accepted project replacement starts a clean Survey baseline", async ({ page }) => {
  page.once("dialog", (dialog) => dialog.accept())
  await projectFile(page).setInputFiles(project)
  await expect(page.getByText("Project opened")).toBeVisible()
  await expect.poll(() => warnsBeforeLeaving(page)).toBe(false)
})

test("a failed project replacement preserves the Survey draft and warning", async ({ page }) => {
  const name = page.getByLabel("Project name")
  await name.fill("Unsaved survey draft")
  await projectFile(page).setInputFiles({
    name: "broken.json",
    mimeType: "application/json",
    buffer: Buffer.from("{"),
  })

  await expect(page.locator('section[aria-label="Site survey"] [role="alert"]')).toContainText(
    "Invalid JSON.",
  )
  await expect(name).toHaveValue("Unsaved survey draft")
  await expect.poll(() => warnsBeforeLeaving(page)).toBe(true)
})

test("loading a project clears only Survey changes", async ({ page }) => {
  const name = page.getByLabel("Project name")
  await name.fill("Survey draft")
  await click(page, "Preview")
  const source = page.getByRole("textbox", { name: "Document source" })
  const original = await source.inputValue()
  await source.fill("Preview draft")

  await click(page, "Survey")
  page.once("dialog", (dialog) => dialog.accept())
  await projectFile(page).setInputFiles(project)
  await expect(page.getByText("Project opened")).toBeVisible()
  await expect.poll(() => warnsBeforeLeaving(page)).toBe(true)

  await click(page, "Preview")
  await source.fill(original)
  await expect.poll(() => warnsBeforeLeaving(page)).toBe(false)
})

test("a completed export in one tool does not clear another tool's draft", async ({ page }) => {
  await click(page, "Preview")
  const source = page.getByRole("textbox", { name: "Document source" })
  const original = await source.inputValue()
  await source.fill("Preview draft")
  await click(page, "Notes")
  await page.getByRole("textbox", { name: "Field notes" }).fill("Notes draft")

  await click(page, "Preview")
  const [download] = await Promise.all([page.waitForEvent("download"), click(page, "Export")])
  expect(await download.path()).toBeTruthy()
  await source.fill(original)
  await expect.poll(() => warnsBeforeLeaving(page)).toBe(true)
})

for (const tool of ["Survey", "Notes", "Preview", "Automation"] as const) {
  test(`${tool} returns clean when its edits are undone`, async ({ page }) => {
    if (tool === "Survey") {
      const field = page.getByLabel("Project name")
      const original = await field.inputValue()
      await field.fill("Temporary survey name")
      await expect.poll(() => warnsBeforeLeaving(page)).toBe(true)
      await field.fill(original)
    } else if (tool === "Notes") {
      await click(page, "Notes")
      const field = page.getByRole("textbox", { name: "Field notes" })
      const original = await field.evaluate((element) => element.innerHTML)
      await field.click()
      await page.keyboard.press("Control+End")
      await page.keyboard.type(" x")
      await page.keyboard.press("Backspace")
      await page.keyboard.press("Backspace")
      expect(await field.evaluate((element) => element.innerHTML)).toBe(original)
      await page.keyboard.press("Control+Home")
      await click(page, "Increase font size")
      await expect.poll(() => warnsBeforeLeaving(page)).toBe(true)
      await click(page, "Decrease font size")
    } else if (tool === "Preview") {
      await click(page, "Preview")
      const field = page.getByRole("textbox", { name: "Document source" })
      const original = await field.inputValue()
      await field.fill("Temporary preview source")
      await expect.poll(() => warnsBeforeLeaving(page)).toBe(true)
      await field.fill(original)
    } else {
      await click(page, "Automation")
      const field = page.getByLabel("Node label")
      const original = await field.inputValue()
      await field.fill("Temporary workflow label")
      await expect.poll(() => warnsBeforeLeaving(page)).toBe(true)
      await field.fill(original)
    }

    await expect.poll(() => warnsBeforeLeaving(page)).toBe(false)
  })
}

for (const [tool, tab, fieldLabel, exportButton] of [
  ["Survey", null, "Project name", "Save"],
  ["Notes", "Notes", "Field notes", "Save to Device"],
  ["Preview", "Preview", "Document source", "Export"],
  ["Workflow Simulation", "Automation", "Node label", "Save workflow snapshot"],
] as const) {
  test(`${tool} stays dirty after its export download completes`, async ({ page }) => {
    if (tab) await click(page, tab)
    const field =
      fieldLabel === "Document source"
        ? page.getByRole("textbox", { name: fieldLabel })
        : page.getByLabel(fieldLabel)
    await field.fill("Unsaved draft")
    const [download] = await Promise.all([
      page.waitForEvent("download"),
      click(page, exportButton),
    ])
    expect(await download.path()).toBeTruthy()
    await expect.poll(() => warnsBeforeLeaving(page)).toBe(true)
  })
}

for (const [tool, tab, fieldLabel, exportButton] of [
  ["Survey", null, "Project name", "Save"],
  ["Notes", "Notes", "Field notes", "Save to Device"],
  ["Preview", "Preview", "Document source", "Export"],
  ["Workflow Simulation", "Automation", "Node label", "Save workflow snapshot"],
] as const) {
  test(`${tool} stays dirty when its export is cancelled`, async ({ page }) => {
    if (tab) await click(page, tab)
    const field =
      fieldLabel === "Document source"
        ? page.getByRole("textbox", { name: fieldLabel })
        : page.getByLabel(fieldLabel)
    await field.fill("Unsaved draft")
    const [download] = await Promise.all([
      page.waitForEvent("download"),
      click(page, exportButton),
    ])
    await download.cancel()
    await expect.poll(() => warnsBeforeLeaving(page)).toBe(true)
  })
}

for (const [tool, tab, fieldLabel, exportButton] of [
  ["Notes", "Notes", "Field notes", "Save to Device"],
  ["Preview", "Preview", "Document source", "Export"],
  ["Workflow Simulation", "Automation", "Node label", "Save workflow snapshot"],
] as const) {
  test(`${tool} stays dirty when its export fails`, async ({ page }) => {
    if (tab) await click(page, tab)
    const field =
      fieldLabel === "Document source"
        ? page.getByRole("textbox", { name: fieldLabel })
        : page.getByLabel(fieldLabel)
    await field.fill("Unsaved draft")
    await expect.poll(() => warnsBeforeLeaving(page)).toBe(true)
    await page.evaluate(() => {
      URL.createObjectURL = () => {
        throw new Error("Simulated download failure")
      }
    })
    await click(page, exportButton)
    await expect(page.getByText("Simulated download failure")).toBeVisible()
    await expect.poll(() => warnsBeforeLeaving(page)).toBe(true)
  })
}

test("reloading warns for an unsaved draft, and a clean reload stays clean", async ({ page }) => {
  await page.reload()
  await expect(page.locator("[data-device]")).toHaveCount(5)
  await expect.poll(() => warnsBeforeLeaving(page)).toBe(false)

  await page.getByLabel("Project name").fill("Unsaved before reload")
  page.once("dialog", (dialog) => {
    expect(dialog.type()).toBe("beforeunload")
    dialog.accept()
  })
  await page.reload()
  await expect(page.getByLabel("Project name")).toHaveValue(/.+/)
  await expect.poll(() => warnsBeforeLeaving(page)).toBe(false)
})

test("closing the browser tab warns while a tool has an unsaved draft", async ({ page }) => {
  await click(page, "Automation")
  await page.getByLabel("Node label").fill("Unsaved before close")
  await expect.poll(() => warnsBeforeLeaving(page)).toBe(true)
  let prompted = false
  page.once("dialog", (dialog) => {
    prompted = dialog.type() === "beforeunload"
    dialog.accept()
  })
  await page.close({ runBeforeUnload: true })
  await expect.poll(() => prompted).toBe(true)
  expect(prompted).toBe(true)
  expect(page.isClosed()).toBe(true)
})

test("edits in each tool stay pending across navigation and cancelled exports", async ({ page }) => {
  await click(page, "Preview")
  const source = page.getByRole("textbox", { name: "Document source" })
  await source.fill("Draft from Preview")
  await expect.poll(() => warnsBeforeLeaving(page)).toBe(true)

  await click(page, "Notes")
  const [download] = await Promise.all([
    page.waitForEvent("download"),
    click(page, "Save to Device"),
  ])
  await download.cancel()
  await expect.poll(() => warnsBeforeLeaving(page)).toBe(true)

  const notes = page.getByRole("textbox", { name: "Field notes" })
  await notes.fill("Draft from Notes")
  await click(page, "Automation")
  await page.getByLabel("Node label").fill("Draft from Automation")
  await click(page, "Survey")
  await page.getByLabel("Project name").fill("Draft from Survey")
  await expect.poll(() => warnsBeforeLeaving(page)).toBe(true)
})

test("a failed survey save keeps the unsaved warning", async ({ page }) => {
  await page.getByLabel("Project name").fill("Unsaved survey")
  await page.evaluate(() => {
    URL.createObjectURL = () => {
      throw new Error("Simulated download failure")
    }
  })
  await click(page, "Save")
  await expect(page.locator('section[aria-label="Site survey"] [role="alert"]')).toContainText(
    "Simulated download failure",
  )
  await expect.poll(() => warnsBeforeLeaving(page)).toBe(true)
})
