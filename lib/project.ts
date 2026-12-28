import { z } from "zod"

export const FILE_LIMIT = 10 * 1024 * 1024
export const IMAGE_LIMIT = 5 * 1024 * 1024
export const MAX_SIDE = 8192
const id = z.string().regex(/^[a-zA-Z0-9_-]{1,80}$/)
const text = z
  .string()
  .max(4096)
  .refine((s) => s.isWellFormed() && !/[^\t\n\r\u0020-\uD7FF\uE000-\uFFFD\u{10000}-\u{10FFFF}]/u.test(s))
const label = text.max(160)
const color = z.string().regex(/^#[a-f\d]{6}$/i)
const number = (min: number, max: number) => z.number().min(min).max(max)
const point = { x: number(-100000, 100000), y: number(-100000, 100000) }
const box = {
  id,
  ...point,
  width: number(12, 16384),
  height: number(12, 16384),
  zIndex: number(-10000, 10000),
}
const device = z.strictObject({
  ...box,
  type: id,
  category: id,
  label,
  rotation: number(0, 360),
  color,
  iconColor: color,
  properties: z.record(id, text),
  locked: z.boolean(),
  visible: z.boolean(),
})
const cable = z.strictObject({
  id,
  fromId: id,
  toId: id,
  connectionType: z.enum(["ethernet", "fiber", "power", "wifi", "vpn", "api", "serial", "custom"]),
  lineStyle: z.enum(["solid", "dashed", "dotted"]),
  lineWidth: number(0.5, 12),
  color,
  label,
  labelPosition: number(0, 1),
  animated: z.boolean(),
  animationSpeed: number(0.1, 5),
  routingType: z.enum(["straight", "orthogonal", "curved"]),
})
const note = z.strictObject({
  ...box,
  content: text,
  backgroundType: z.enum(["solid", "gradient", "transparent"]),
  backgroundColor: color,
  borderColor: color,
  borderWidth: number(0, 12),
  borderRadius: number(0, 80),
  textColor: color,
  fontSize: number(8, 72),
  textAlign: z.enum(["left", "center", "right"]),
  padding: number(0, 80),
  locked: z.boolean(),
})
const region = z.strictObject({
  ...box,
  name: label,
  fillColor: z.string().regex(/^#[a-f\d]{6}([a-f\d]{2})?$/i),
  strokeColor: color,
  strokeWidth: number(0, 12),
  strokeStyle: z.enum(["solid", "dashed"]),
})
const flow = z.strictObject({
  id,
  name: label,
  connectionIds: z.array(id).max(1000),
  icon: z.enum(["mail", "data", "ping", "video"]),
  iconColor: color,
  speed: number(0.1, 5),
  active: z.boolean(),
})
const viewport = {
  zoom: number(0.0001, 5),
  panOffset: z.strictObject({ x: number(-1000000, 1000000), y: number(-1000000, 1000000) }),
  gridEnabled: z.boolean(),
  snapToGrid: z.boolean(),
  gridSize: number(4, 100),
  backgroundOpacity: number(0, 1),
}
const graph = {
  devices: z.array(device).max(500),
  connections: z.array(cable).max(1000),
  textBoxes: z.array(note).max(200),
  regions: z.array(region).max(200),
  flowAnimations: z.array(flow).max(200),
}
const v1 = z.strictObject({
  ...graph,
  version: z.literal("1.0"),
  exportedAt: z.string().optional(),
  canvas: z.strictObject(viewport),
})
const image = z.strictObject({
  src: z
    .string()
    .max(7_000_000)
    .regex(/^data:image\/(?:png|jpeg|webp);base64,[A-Za-z0-9+/]+={0,2}$/),
  width: z.int().positive().max(MAX_SIDE),
  height: z.int().positive().max(MAX_SIDE),
})
const project = z.strictObject({
  ...graph,
  version: z.literal("2.0"),
  name: label,
  canvas: z.strictObject({ ...viewport, panLocked: z.boolean(), backgroundImage: image.nullable() }),
})
export type Project = z.infer<typeof project>
export type Device = z.infer<typeof device>
export type Cable = z.infer<typeof cable>
export type Note = z.infer<typeof note>
export type Region = z.infer<typeof region>
export type Plan = z.infer<typeof image>
export type Item = Device | Cable | Note | Region

export function blank(): Project {
  return {
    version: "2.0",
    name: "Untitled survey",
    devices: [],
    connections: [],
    textBoxes: [],
    regions: [],
    flowAnimations: [],
    canvas: {
      zoom: 1,
      panOffset: { x: 0, y: 0 },
      gridEnabled: true,
      gridSize: 20,
      snapToGrid: true,
      panLocked: false,
      backgroundImage: null,
      backgroundOpacity: 0.75,
    },
  }
}

export function parseProject(input: unknown): Project {
  let data = input
  if (!data || typeof data !== "object" || !("version" in data)) throw Error("Missing project version.")
  if (data.version === "1.0") {
    const old = v1.safeParse(data)
    if (!old.success) throw Error("Incomplete version 1.0 diagram.")
    const { canvas, devices, connections, flowAnimations, textBoxes, regions } = old.data
    data = {
      version: "2.0",
      name: "Imported survey",
      canvas: { ...canvas, panLocked: false, backgroundImage: null },
      devices,
      connections,
      flowAnimations,
      textBoxes,
      regions,
    }
  } else if (data.version !== "2.0") throw Error("Unsupported version. Open a 1.0 or 2.0 project.")
  const result = project.safeParse(data)
  if (!result.success)
    throw Error("Invalid project field: " + (result.error.issues[0].path.join(".") || "structure"))
  const p = result.data
  const all = [...p.devices, ...p.connections, ...p.regions, ...p.textBoxes, ...p.flowAnimations]
  if (new Set(all.map((o) => o.id)).size !== all.length) throw Error("Duplicate object ID.")
  const devices = new Set(p.devices.map((d) => d.id))
  const links = new Set(p.connections.map((c) => c.id))
  for (const c of p.connections) {
    if (c.fromId === c.toId || !devices.has(c.fromId) || !devices.has(c.toId))
      throw Error("Invalid cable endpoint.")
  }
  for (const f of p.flowAnimations)
    if (f.connectionIds.some((i) => !links.has(i))) throw Error("Missing flow cable.")
  return p
}

export function serialize(p: Project) {
  const blob = new Blob([JSON.stringify(parseProject(p))], { type: "application/json" })
  if (blob.size > FILE_LIMIT) throw Error("Project exceeds 10 MiB. Reduce the plan or notes.")
  return blob
}

export function removeItem(p: Project, id: string): Project {
  const connections = p.connections.filter((c) => ![c.id, c.fromId, c.toId].includes(id))
  const live = new Set(connections.map((c) => c.id))
  return {
    ...p,
    connections,
    devices: p.devices.filter((d) => d.id !== id),
    textBoxes: p.textBoxes.filter((t) => t.id !== id),
    regions: p.regions.filter((r) => r.id !== id),
    flowAnimations: p.flowAnimations.map((f) => ({
      ...f,
      connectionIds: f.connectionIds.filter((i) => live.has(i)),
    })),
  }
}
