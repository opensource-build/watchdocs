import type { Cable, Device, Project } from "./project"

type Point = { x: number; y: number }
export const matrix = "matrix(1 .22 -.46 .74 0 0)"
export const project = ({ x, y }: Point, angled: boolean) =>
  angled ? { x: x - 0.46 * y, y: 0.22 * x + 0.74 * y } : { x, y }
export const center = (d: Device) => ({ x: d.x + d.width / 2, y: d.y + d.height / 2 })
export function route(c: Cable, a: Device, b: Device) {
  const s = center(a),
    e = center(b)
  const mx = (s.x + e.x) / 2,
    my = (s.y + e.y) / 2
  const line =
    c.routingType === "orthogonal"
      ? `L${mx} ${s.y} L${mx} ${e.y} L`
      : c.routingType === "curved"
        ? `Q${mx} ${s.y} ${mx} ${my} Q${mx} ${e.y} `
        : "L"
  const t = c.labelPosition
  const lerp = (x: number, y: number) => x + (y - x) * t
  const label = { x: lerp(s.x, e.x), y: lerp(s.y, e.y) }
  if (c.routingType === "orthogonal") {
    const dx = Math.abs(e.x - s.x),
      dy = Math.abs(e.y - s.y)
    const pos = t * (dx + dy)
    label.x = s.x + Math.sign(e.x - s.x) * (Math.min(pos, dx / 2) + Math.max(0, pos - dx / 2 - dy))
    label.y = s.y + Math.sign(e.y - s.y) * Math.min(dy, Math.max(0, pos - dx / 2))
  } else if (c.routingType === "curved") {
    const u = 2 * (t < 0.5 ? t : 1 - t)
    label.x = t < 0.5 ? s.x + (mx - s.x) * u * (2 - u) : e.x + (mx - e.x) * u * (2 - u)
    label.y = t < 0.5 ? s.y + (my - s.y) * u * u : e.y + (my - e.y) * u * u
  }
  return { path: `M${s.x} ${s.y} ${line}${e.x} ${e.y}`, label }
}

type Box = Point & { width: number; height: number }

function corners({ x, y, width, height }: Box) {
  return [x, x + width].flatMap((u) => [y, y + height].map((v) => ({ x: u, y: v })))
}

// Local rectangles shared by Drawing and Fit, before rotation about the device center.
export function equipmentRects(d: Device, angled: boolean) {
  const { width, height } = d
  const x = -width / 2, y = -height / 2
  return {
    shadow: { x: x + 2, y: y + 4, width, height },
    base: { x, y: y - 11, width, height: height + 11 },
    face: { x, y: y - (angled ? 12 : 0), width, height },
  }
}

export function bounds(p: Project, angled: boolean, rendered?: Box) {
  const plan = p.canvas.backgroundImage
  const points = p.regions.flatMap(corners)
  if (plan) {
    points.push(...corners({ x: 0, y: 0, width: plan.width, height: plan.height }))
    if (angled) points.push(...corners({ x: 0, y: 10, width: plan.width, height: plan.height }))
  }
  // Only the floor and regions follow the plane transform. Notes stay upright.
  const scene = points.map(pt => project(pt, angled))
  for (const note of p.textBoxes) scene.push(...corners({ ...note, ...project(note, angled) }))
  for (const d of p.devices) {
    if (!d.visible) continue
    const c = project(center(d), angled)
    const radians = d.rotation * Math.PI / 180
    const cos = Math.cos(radians), sin = Math.sin(radians)
    const { face, shadow, base } = equipmentRects(d, angled)
    for (const box of angled ? [face, shadow, base] : [face, shadow]) {
      for (const { x, y } of corners(box)) {
        scene.push({ x: c.x + x * cos - y * sin, y: c.y + x * sin + y * cos })
      }
    }
  }
  if (!scene.length) return { x: 0, y: 0, width: 900, height: 600 }
  // The live SVG also knows the font-dependent label and cable extents.
  if (rendered && rendered.width && rendered.height) scene.push(...corners(rendered))
  const xs = scene.map(pt => pt.x), ys = scene.map(pt => pt.y)
  const x = Math.min(...xs), y = Math.min(...ys)
  return { x, y, width: Math.max(...xs) - x, height: Math.max(...ys) - y }
}

export function fit(rect: DOMRect | { width: number; height: number }, b: ReturnType<typeof bounds>) {
  const pad = rect.width < 600 ? 12 : 36
  const zoom = Math.max(
    0.0001,
    Math.min(2, (rect.width - pad) / (b.width + 24), (rect.height - pad) / (b.height + 48)),
  )
  return {
    zoom,
    panOffset: {
      x: (rect.width - b.width * zoom) / 2 - b.x * zoom,
      y: (rect.height - b.height * zoom) / 2 - b.y * zoom,
    },
  }
}
