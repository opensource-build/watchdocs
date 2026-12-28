import { test } from "node:test"
import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { blank, parseProject, serialize, removeItem } from "../lib/project.ts"
import { simulate } from "../lib/simulate.ts"
import { bounds, fit, project, route } from "../lib/geometry.ts"

const sample = () => JSON.parse(readFileSync("public/east-annex.json", "utf8"))
test("v2 exact portable bytes and all fields", async () => {
  const p = sample()
  assert.deepEqual(JSON.parse(await serialize(p).text()), p)
  assert.deepEqual(parseProject(blank()), blank())
})
test("v1 migrates the original exporter shape", () => {
  const p = sample()
  delete p.canvas.backgroundImage
  delete p.canvas.panLocked
  delete p.name
  p.version = "1.0"
  p.exportedAt = "2025-12-01"
  const next = parseProject(p)
  assert.equal(next.version, "2.0")
  assert.equal(next.canvas.backgroundImage, null)
  assert.equal(next.canvas.panLocked, false)
  assert.deepEqual(next.devices, p.devices)
})
for (const [name, mutate] of Object.entries({
  version: (p) => (p.version = "3.0"),
  missing: (p) => delete p.devices,
  duplicate: (p) => (p.devices[0].id = "c1"),
  missingEndpoint: (p) => (p.connections[0].fromId = "absent"),
  selfLink: (p) => (p.connections[0].fromId = "sw"),
  dimension: (p) => (p.devices[1].width = 0),
  opacity: (p) => (p.canvas.backgroundOpacity = 1.1),
  color: (p) => (p.devices[0].color = "blue"),
  zoom: (p) => (p.canvas.zoom = Infinity),
  count: (p) => (p.devices = Array(501).fill(p.devices[0])),
  label: (p) => (p.devices[0].label = "a".repeat(161)),
  foreignField: (p) => (p.extra = 1),
})) {
  test("rejects " + name, () => {
    const p = sample()
    mutate(p)
    assert.throws(() => parseProject(p))
  })
}
test("delete cascades links and flow references immutably", () => {
  const p = sample()
  p.flowAnimations = [
    {
      id: "flow",
      name: "Video",
      icon: "video",
      connectionIds: ["c1", "c3"],
      iconColor: "#ffffff",
      speed: 1,
      active: true,
    },
  ]
  const next = removeItem(p, "cam1")
  assert.equal(next.connections.length, 3)
  assert.deepEqual(next.flowAnimations[0].connectionIds, ["c3"])
  assert.equal(p.devices.length, 5)
  assert.deepEqual(parseProject(next), next)
})
test("routes share exact centers and label on bend", () => {
  const p = sample(),
    c = p.connections[3],
    a = p.devices[1],
    b = p.devices[4]
  assert.deepEqual(route(c, a, b), { path: "M464 134 L605 134 L605 448 L746 448", label: { x: 605, y: 291 } })
  assert.equal(
    route({ ...c, routingType: "curved" }, a, b).path,
    "M464 134 Q605 134 605 291 Q605 448 746 448",
  )
  assert.deepEqual(project({ x: 100, y: 100 }, true), { x: 54, y: 96 })
})
test("fit keeps angled and flat plan inside narrow viewport", () => {
  for (const angled of [true, false]) {
    const b = bounds(sample(), angled)
    const { zoom, panOffset } = fit({ width: 360, height: 450 }, b)
    assert.ok(b.x * zoom + panOffset.x >= 0)
    assert.ok((b.x + b.width) * zoom + panOffset.x <= 360)
    assert.ok((b.y + b.height) * zoom + panOffset.y <= 450)
  }
})
const nodes = [
  { id: "n", label: "Trigger", type: "manual" },
  { id: "o", label: "Output", type: "save" },
]
test("graph order is independent of array order", () => {
  assert.deepEqual(simulate([...nodes].reverse(), [{ from: "n", to: "o" }]), { steps: ["Trigger", "Output"] })
})
test("empty, disconnected, incomplete and cyclic workflows explain failure", () => {
  assert.match(simulate([], []).error, /trigger/)
  assert.match(simulate(nodes, []).error, /Connect/)
  assert.match(simulate(nodes, [{ from: "n", to: "x" }]).error, /endpoint/)
  assert.match(
    simulate(nodes, [
      { from: "n", to: "o" },
      { from: "o", to: "n" },
    ]).error,
    /Cycle/,
  )
})

function checkFit(p, angled, width, height) {
  const b = bounds(p, angled)
  const { zoom, panOffset } = fit({ width, height }, b)
  const margin = (width < 600 ? 6 : 18) - 1e-6
  function inside(x, y) {
    const px = x * zoom + panOffset.x, py = y * zoom + panOffset.y
    assert.ok(px >= margin && px <= width - margin && py >= margin && py <= height - margin,
      JSON.stringify({ px, py, width, height, zoom, angled }))
  }
  for (const d of p.devices.filter(d => d.visible)) {
    const c = project({ x: d.x + d.width / 2, y: d.y + d.height / 2 }, angled)
    for (const x of [-d.width / 2, d.width / 2]) {
      for (const y of [-d.height / 2, d.height / 2]) {
        const v = y - (angled ? 12 : 0)
        const r = Math.hypot(x, v), a = Math.atan2(v, x) + d.rotation * Math.PI / 180
        inside(c.x + r * Math.cos(a), c.y + r * Math.sin(a))
      }
    }
  }
  for (const t of p.textBoxes) {
    const pt = project(t, angled)
    inside(pt.x, pt.y)
    inside(pt.x + t.width, pt.y + t.height)
  }
  return b
}

test("Fit frames the 500 by 12 device rotated 90 degrees", () => {
  const p = blank()
  p.devices.push({ ...sample().devices[0], x: 0, y: 0, width: 500, height: 12, rotation: 90 })
  checkFit(parseProject(p), false, 900, 600)
})

test("Fit handles projected centers, extreme aspect ratios, notes, plans and hidden devices", () => {
  const p = blank()
  const source = sample()
  assert.deepEqual(bounds(p, true), { x: 0, y: 0, width: 900, height: 600 })
  const d = { ...source.devices[0], x: -1200, y: -400, width: 12, height: 16384 }
  p.devices.push(d)
  for (const angled of [false, true]) {
    for (const rotation of [0, 17.25, 45, 90, 180, 270, 359, 360]) {
      d.rotation = rotation
      checkFit(p, angled, 320, 640)
      checkFit(p, angled, 1600, 400)
    }
    checkFit({ ...source, devices: [...source.devices, { ...d, rotation: 62 }] }, angled, 800, 600)
    checkFit({ ...blank(), textBoxes: [{ ...source.textBoxes[0], width: 4000, height: 12 }] }, angled, 380, 240)
  }
  d.visible = false
  assert.deepEqual(bounds(p, false), bounds(blank(), false))
  d.rotation = -45
  assert.throws(() => parseProject(p))
})
