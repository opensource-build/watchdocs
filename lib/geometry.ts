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

export function bounds(p: Project, angled: boolean) {
  const plan = p.canvas.backgroundImage
  const boxes = [...p.devices, ...p.textBoxes, ...p.regions]
  const rects = plan ? [...boxes, { x: 0, y: 0, width: plan.width, height: plan.height }] : boxes
  if (!rects.length) return { x: 0, y: 0, width: 900, height: 600 }
  const points = rects.flatMap((b) =>
    [b.x, b.x + b.width].flatMap((x) => [b.y, b.y + b.height].map((y) => project({ x, y }, angled))),
  )
  const xs = points.map((pt) => pt.x),
    ys = points.map((pt) => pt.y)
  const x = Math.min(...xs),
    y = Math.min(...ys)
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
