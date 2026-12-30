"use client"

import { useEffect, useState, useRef, useLayoutEffect, type PointerEvent } from "react"
import {
  ArrowLeft,
  Box,
  Check,
  FilePlus2,
  FolderOpen,
  Grid3X3,
  Hand,
  ImagePlus,
  Layers,
  Link2,
  Lock,
  Maximize,
  Minus,
  MousePointer2,
  PanelLeft,
  Plus,
  Save,
  Scan,
  SquareDashed,
  StickyNote,
  Unlock,
  Download,
  X,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { toast } from "sonner"
import demo from "@/public/east-annex.json"
import {
  blank,
  parseProject,
  removeItem,
  serialize,
  type Item,
  type Project,
  type Device,
} from "@/lib/project"
import { download, readPlan, readProject } from "@/lib/files"
import { bounds, fit } from "@/lib/geometry"
import { Drawing, snapshot } from "./diagram/drawing"
import { Library } from "./diagram/library"
import { Inspector } from "./diagram/inspector"
import { CONNECTION_TYPES, DEVICE_CATALOG, type DeviceType } from "./diagram/catalog"

const tools = [
  ["Select", "v", MousePointer2],
  ["Pan", "h", Hand],
  ["Connect", "c", Link2],
  ["Note", "t", StickyNote],
  ["Region", "r", SquareDashed],
] as const
type Tool = (typeof tools)[number][0]
type Point = { x: number; y: number }
type Drag = { start: Point; origin: Point; item?: Item }
// Random UUIDs require a secure context. Local diagram IDs also work on HTTP LANs.
const uid = () => crypto.randomUUID?.() ?? Array.from(crypto.getRandomValues(new Uint32Array(4))).join("-")
const title = (i: Item) => ("label" in i ? i.label : "content" in i ? i.content : i.name) || i.id
const mobile = () => matchMedia("(max-width: 849px)").matches
const sample = parseProject(demo)
const projectFingerprint = (project: Project) => JSON.stringify(project)
function replace(list: Item[], item: Item) {
  return list.map((o) => (o.id === item.id ? item : o))
}
function updated(p: Project, item: Item, add = false) {
  const key =
    "properties" in item
      ? "devices"
      : "content" in item
        ? "textBoxes"
        : "fromId" in item
          ? "connections"
          : "regions"
  return { ...p, [key]: add ? [...p[key], item] : replace(p[key], item) }
}

export function PlaygroundDiagram({ onDirtyChange }: { onDirtyChange: (dirty: boolean) => void }) {
  const [p, set] = useState(sample)
  const baseline = useRef<string | null>(null)
  const currentProject = useRef(p)
  const baselineFrozen = useRef(false)
  const [baselineReady, setBaselineReady] = useState(false)
  const [angled, angle] = useState(false)
  const [preview, look] = useState(() => blank().canvas)
  const [tool, choose] = useState<Tool>("Select")
  const [selected, select] = useState("")
  const [from, link] = useState("")
  const [cableType, cable] = useState("ethernet")
  const [panel, show] = useState<"Equipment" | "Objects" | "Plan" | "Inspector" | "">("Equipment")
  const [busy, loading] = useState(false)
  const [error, report] = useState("")
  const [auto, autoFit] = useState(true)
  const canvas = useRef<HTMLDivElement>(null),
    svg = useRef<SVGSVGElement>(null)
  const file = useRef<HTMLInputElement>(null),
    image = useRef<HTMLInputElement>(null)
  const drag = useRef<Drag | null>(null)
  const view = angled ? preview : p.canvas
  const { zoom, panOffset } = view
  const items = [...p.devices, ...p.connections, ...p.textBoxes, ...p.regions]
  const hasDrawing = p.canvas.backgroundImage || p.textBoxes.length || p.regions.length || p.devices.some(d => d.visible)
  const item = items.find((i) => i.id === selected)
  const [narrow, setNarrow] = useState(false)
  const side = useRef<HTMLElement>(null)

  useLayoutEffect(() => {
    currentProject.current = p
  }, [p])
  useLayoutEffect(() => {
    const query = matchMedia("(max-width: 849px)")
    const resize = () => {
      setNarrow(query.matches)
      if (query.matches) show("")
    }
    resize()
    query.addEventListener("change", resize)
    return () => query.removeEventListener("change", resize)
  }, [])
  useLayoutEffect(() => {
    const el = canvas.current!
    const resize = () => {
      const rect = el.getBoundingClientRect()
      if (!rect.width || !rect.height) return
      const current = currentProject.current
      const rendered = svg.current?.querySelector<SVGGElement>("[data-drawing]")?.getBBox()
      if (angled) look((v) => ({ ...v, ...fit(rect, bounds(current, true, rendered)) }))
      else if (auto) {
        const fitted = {
          ...current,
          canvas: { ...current.canvas, ...fit(rect, bounds(current, false, rendered)) },
        }
        if (baseline.current === null) {
          baseline.current = projectFingerprint(fitted)
          setBaselineReady(true)
        } else if (!baselineFrozen.current) baseline.current = projectFingerprint(fitted)
        set(fitted)
      }
    }
    resize()
    const observer = new ResizeObserver(resize)
    observer.observe(el)
    return () => observer.disconnect()
  }, [auto, angled, angled ? p : null])

  useEffect(() => {
    if (baselineReady && baseline.current !== null)
      onDirtyChange(projectFingerprint(p) !== baseline.current)
  }, [p, onDirtyChange, baselineReady])

  function change(next: Project) {
    baselineFrozen.current = true
    report("")
    autoFit(false)
    set(next)
  }
  function camera(patch: Partial<Project["canvas"]>) {
    if (patch.panOffset && Object.values(patch.panOffset).some((v) => Math.abs(v) > 1000000)) {
      report("View limit reached. Choose Fit to recenter.")
      return
    }
    if (angled) look({ ...preview, ...patch })
    else {
      baselineFrozen.current = true
      autoFit(false)
      set({ ...p, canvas: { ...p.canvas, ...patch } })
    }
  }
  function fitView() {
    const rendered = svg.current?.querySelector<SVGGElement>("[data-drawing]")?.getBBox()
    camera(fit(canvas.current!.getBoundingClientRect(), bounds(p, angled, rendered)))
    if (!angled) autoFit(true)
  }
  function magnify(factor: number) {
    const el = canvas.current!,
      z = Math.max(0.0001, Math.min(5, zoom * factor))
    const shift = (v: number, size: number) => size / 2 - ((size / 2 - v) * z) / zoom
    camera({
      zoom: z,
      panOffset: { x: shift(panOffset.x, el.clientWidth), y: shift(panOffset.y, el.clientHeight) },
    })
  }
  function mode(t: Tool) {
    choose(t)
    link("")
    select("")
    drag.current = null
    show(mobile() ? "" : "Equipment")
  }
  function inspect(id: string, force = false) {
    select(id)
    if (!mobile() || force) show("Inspector")
  }
  function insert(i: Item) {
    const next = updated(p, i, true)
    if (
      next.devices.length > 500 ||
      next.connections.length > 1000 ||
      next.regions.length > 200 ||
      next.textBoxes.length > 200
    ) {
      report("Object limit reached. Remove an item first.")
      return
    }
    change(next)
    mode("Select")
    inspect(i.id)
  }
  function remove() {
    if (!item || angled) return
    if (
      "properties" in item &&
      p.connections.some((c) => c.fromId === item.id || c.toId === item.id) &&
      !confirm("Delete equipment and its cables?")
    )
      return
    change(removeItem(p, item.id))
    mode("Select")
  }
  function snap(v: number) {
    const step = p.canvas.gridSize
    return Math.min(
      100000,
      Math.max(-100000, p.canvas.snapToGrid ? Math.round(v / step) * step : Math.round(v)),
    )
  }
  function point(x: number, y: number) {
    return { x: snap((x - panOffset.x) / zoom), y: snap((y - panOffset.y) / zoom) }
  }
  function add(d: DeviceType) {
    const el = canvas.current!
    const origin = point(el.clientWidth / 2 - 26 * zoom, el.clientHeight / 2 - 26 * zoom)
    let pos = origin
    for (let ring = 1; ring <= 25; ring++) {
      if (
        !p.devices.some(
          (o) =>
            o.visible &&
            pos.x < o.x + o.width + 15 &&
            pos.x + 67 > o.x &&
            pos.y < o.y + o.height + 25 &&
            pos.y + 77 > o.y,
        )
      )
        break
      const n = ring - 1,
        step = 110 * Math.floor(1 + n / 4)
      pos = {
        x: snap(origin.x + [1, -1, 0, 0][n % 4] * step),
        y: snap(origin.y + [0, 0, 1, -1][n % 4] * step),
      }
    }
    insert({
      id: uid(),
      type: d.type,
      category: d.category,
      label: d.label,
      ...pos,
      width: 52,
      height: 52,
      rotation: 0,
      color: d.defaultColor,
      iconColor: "#ffffff",
      properties: {},
      visible: true,
      locked: false,
      zIndex: 1,
    })
  }
  function place(pos: Point) {
    const box = { id: uid(), ...pos, width: 220, height: 130, zIndex: 0 }
    if (tool === "Region")
      insert({
        ...box,
        name: "Zone",
        fillColor: "#116c8320",
        strokeColor: "#116c83",
        strokeWidth: 2,
        strokeStyle: "dashed",
      })
    else
      insert({
        ...box,
        content: "Field note",
        backgroundType: "solid",
        backgroundColor: "#fff2c9",
        textColor: "#553a0b",
        fontSize: 15,
        textAlign: "left",
        borderColor: "#b58b38",
        borderWidth: 1,
        borderRadius: 3,
        padding: 12,
        locked: false,
      })
  }
  function connect(id: string) {
    if (!p.devices.some((d) => d.id === id && d.visible)) return
    if (!from) {
      link(id)
      return
    }
    if (id === from) {
      link("")
      return
    }
    if (p.connections.some((c) => [c.fromId, c.toId].includes(from) && [c.fromId, c.toId].includes(id))) {
      report("Cable already exists. Select another endpoint.")
      return
    }
    const t = CONNECTION_TYPES.find((c) => c.id === cableType)!
    insert({
      id: uid(),
      fromId: from,
      toId: id,
      label: "",
      color: t.color,
      lineStyle: t.defaultStyle,
      lineWidth: 3,
      connectionType: t.id,
      labelPosition: 0.5,
      routingType: "straight",
      animated: false,
      animationSpeed: 1,
    })
  }
  function down(e: PointerEvent<HTMLDivElement>) {
    if (!e.isPrimary || e.button !== 0 || busy) return
    e.currentTarget.focus({ preventScroll: true })
    const start = { x: e.clientX, y: e.clientY }
    const id = (e.target as Element).closest("[data-item]")?.getAttribute("data-item")
    const obj = items.find((i) => i.id === id)
    const rect = e.currentTarget.getBoundingClientRect()
    if (!angled && tool === "Connect") {
      if (obj) connect(obj.id)
      return
    }
    if (!angled && (tool === "Note" || tool === "Region"))
      return place(point(start.x - rect.x, start.y - rect.y))
    if (!angled && tool === "Select" && obj) {
      inspect(obj.id)
      if (!("x" in obj) || ("locked" in obj && obj.locked)) return
      drag.current = { start, origin: { x: obj.x, y: obj.y }, item: obj }
    } else {
      if (!angled && tool === "Select") {
        select("")
        if (panel === "Inspector") show(mobile() ? "" : "Equipment")
      }
      if (view.panLocked && !angled) return
      drag.current = { start, origin: panOffset }
    }
    e.currentTarget.setPointerCapture(e.pointerId)
  }
  function move(e: PointerEvent<HTMLDivElement>) {
    const s = drag.current
    if (!s || !e.isPrimary) return
    const dx = e.clientX - s.start.x,
      dy = e.clientY - s.start.y
    if (s.item && "x" in s.item)
      change(updated(p, { ...s.item, x: snap(s.origin.x + dx / zoom), y: snap(s.origin.y + dy / zoom) }))
    else camera({ panOffset: { x: s.origin.x + dx, y: s.origin.y + dy } })
  }
  function reset(next: Project, fitAll: boolean, replaceBaseline = false) {
    if (replaceBaseline) {
      baseline.current = projectFingerprint(next)
      setBaselineReady(true)
    }
    baselineFrozen.current = true
    angle(false)
    mode("Select")
    autoFit(fitAll)
    report("")
    if (fitAll) {
      const rect = canvas.current!.getBoundingClientRect()
      set({ ...next, canvas: { ...next.canvas, ...fit(rect, bounds(next, false)) } })
    } else set(next)
  }
  async function open(input: HTMLInputElement, plan = false) {
    const f = input.files?.[0]
    input.value = ""
    if (!f) return
    loading(true)
    report("")
    try {
      if (plan) {
        const bg = await readPlan(f)
        if (p.canvas.backgroundImage && !confirm("Replace the current floor plan?")) return
        const next = { ...p, canvas: { ...p.canvas, backgroundImage: bg } }
        const frame = fit(canvas.current!.getBoundingClientRect(), bounds(next, false))
        change({ ...next, canvas: { ...next.canvas, ...frame } })
        show("Plan")
      } else {
        const next = await readProject(f)
        if (
          next.devices.some(
            (d) => !DEVICE_CATALOG.some((t) => t.type === d.type && t.category === d.category),
          )
        )
          throw Error("Unknown equipment or category.")
        if (!confirm("Replace the current diagram? Save a copy first if you need it.")) return
        reset(next, false, true)
        toast.success("Project opened", {
          description: "Use Fit to frame this survey on a different screen.",
        })
      }
    } catch (err) {
      report(
        (err instanceof SyntaxError ? "Invalid JSON." : err instanceof Error ? err.message : "Read failed.") +
          " Current survey kept.",
      )
    } finally {
      loading(false)
    }
  }
  function save(vector = false) {
    try {
      download(vector ? snapshot(svg.current!) : serialize(p), vector ? "watchdocs.svg" : "watchdocs.json")
      report("")
      toast.success(vector ? "SVG download requested" : "JSON download requested")
    } catch (err) {
      report(err instanceof Error ? err.message : "Download failed.")
    }
  }
  const restoreCanvasFocus = useRef(false)
  function closePanel() {
    restoreCanvasFocus.current = true
    show("")
  }
  function toggle(name: typeof panel) {
    show(panel === name ? "" : name)
  }
  useLayoutEffect(() => {
    if (panel && narrow) side.current?.querySelector("button")?.focus()
    if (!panel && restoreCanvasFocus.current) {
      restoreCanvasFocus.current = false
      canvas.current?.focus()
    }
  }, [panel, selected, narrow])
  const active = angled ? "Pan" : tool
  const hint = angled
    ? "Read-only · drag to pan"
    : tool === "Connect"
      ? from
        ? "Select destination"
        : "Select source"
      : tool === "Region" || tool === "Note"
        ? "Click to place · Esc cancels"
        : tool === "Pan"
          ? "Drag to pan"
          : item
            ? title(item)
            : "Drag to move · Esc to deselect"
  return (
    <section className="survey" aria-label="Site survey">
      <input
        hidden
        ref={file}
        type="file"
        accept=".json"
        aria-label="Project file"
        onChange={(e) => open(e.currentTarget)}
      />
      <input
        hidden
        ref={image}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        aria-label="Floor plan file"
        onChange={(e) => open(e.currentTarget, true)}
      />
      <div className="survey-top" inert={busy}>
        <input
          className="project-title"
          aria-label="Project name"
          maxLength={160}
          value={p.name}
          disabled={angled || busy}
          placeholder="Untitled survey"
          onChange={(e) => change({ ...p, name: e.target.value })}
        />
        <div className="modes">
          {[false, true].map((v) => (
            <button
              key={String(v)}
              aria-pressed={v === angled}
              onClick={() => {
                angle(v)
                mode("Select")
                show(v || mobile() ? "" : "Equipment")
              }}
            >
              {v ? <Box /> : <Scan />}
              {v ? "2.5D" : "2D"}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-1">
          {!angled && (
            <Button
              size="sm"
              variant="ghost"
              title="New survey"
              aria-label="New survey"
              onClick={() => {
                if (confirm("Start a blank survey? Unsaved edits will be lost.")) reset(blank(), true)
              }}
            >
              <FilePlus2 />
            </Button>
          )}
          {!angled && (
            <Button variant="outline" size="sm" onClick={() => file.current?.click()}>
              <FolderOpen />
              Open
            </Button>
          )}
          <Button
            size="sm"
            variant="outline"
            disabled={!hasDrawing}
            onClick={() => save(true)}
          >
            <Download />
            SVG
          </Button>
          {!angled && (
            <Button size="sm" title="Save project as JSON" onClick={() => save()}>
              <Save />
              Save
            </Button>
          )}
        </div>
      </div>
      {error && (
        <div
          role="alert"
          className="absolute left-2 top-28 right-2 z-30 flex items-center justify-between rounded border border-red-400 bg-red-100 px-4 py-1 text-sm text-red-950"
        >
          {error}
          <Button variant="ghost" size="icon-sm" aria-label="Dismiss error" onClick={() => report("")}>
            <X />
          </Button>
        </div>
      )}
      <div className="survey-main" inert={busy}>
        {!angled && panel && (
          <aside
            ref={side}
            tabIndex={-1}
            aria-label={panel + " panel"}
            className="survey-panel"
            onKeyDown={(e) => {
              if (e.key === "Escape") {
                closePanel()
              }
            }}
          >
            <div className="survey-heading">
              {panel === "Inspector" && (
                <Button
                  variant="ghost"
                  size="icon-sm"
                  aria-label="Back to equipment"
                  onClick={() => show("Equipment")}
                >
                  <ArrowLeft />
                </Button>
              )}
              <strong>{panel}</strong>
              <Button
                className="ml-auto"
                variant="ghost"
                size="icon-sm"
                aria-label="Close panel"
                onClick={() => {
                  closePanel()
                }}
              >
                <X />
              </Button>
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto p-3" key={panel + selected}>
              {panel === "Equipment" && <Library add={add} />}
              {panel === "Objects" && (
                <>
                  {!items.length && <p className="text-sm">Add equipment or a note to start.</p>}
                  {items.map((i) => (
                    <button
                      key={i.id}
                      className="equipment-row"
                      onClick={() => (tool === "Connect" ? connect(i.id) : inspect(i.id, true))}
                    >
                      <span className="truncate">{title(i)}</span>
                      <small className="ml-auto">
                        {"properties" in i
                          ? i.visible
                            ? i.type
                            : "Hidden"
                          : "fromId" in i
                            ? "Cable"
                            : "content" in i
                              ? "Note"
                              : "Region"}
                      </small>
                    </button>
                  ))}
                </>
              )}
              {panel === "Inspector" && item && (
                <Inspector
                  key={item.id}
                  item={item}
                  change={(o) => change(updated(p, o))}
                  remove={remove}
                  duplicate={() => {
                    const d = item as Device
                    insert({
                      ...d,
                      x: snap(d.x + 40),
                      y: snap(d.y + 40),
                      label: d.label.length <= 155 ? d.label + " copy" : d.label,
                      id: uid(),
                    })
                  }}
                />
              )}
              {panel === "Plan" && (
                <div className="survey-fields">
                  <Button variant="outline" size="sm" onClick={() => image.current?.click()}>
                    <ImagePlus />
                    Choose floor plan
                  </Button>
                  <p>PNG, JPEG or WebP · 5 MiB max</p>
                  {p.canvas.backgroundImage && (
                    <>
                      <label>
                        Opacity · {Math.round(view.backgroundOpacity * 100)}%
                        <input
                          type="range"
                          min="0"
                          max="1"
                          step=".05"
                          value={view.backgroundOpacity}
                          onChange={(e) =>
                            change({ ...p, canvas: { ...view, backgroundOpacity: +e.target.value } })
                          }
                        />
                      </label>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          if (confirm("Remove floor plan?"))
                            change({ ...p, canvas: { ...view, backgroundImage: null } })
                        }}
                      >
                        Remove plan
                      </Button>
                    </>
                  )}
                </div>
              )}
            </div>
          </aside>
        )}
        <div inert={Boolean(narrow && panel && !angled)} className="flex min-w-0 flex-1 flex-col">
          {!angled && (
            <div className="survey-tools">
              {(
                [
                  ["Equipment", PanelLeft],
                  ["Objects", Layers],
                  ["Plan", ImagePlus],
                ] as const
              ).map(([name, Icon]) => (
                <button
                  key={name}
                  aria-pressed={panel === name}
                  aria-label={name}
                  title={name}
                  onClick={() => toggle(name)}
                >
                  <Icon />
                  <span>{name}</span>
                </button>
              ))}
              <i />
              {tools.map(([name, key, Icon]) => (
                <button
                  key={key}
                  title={name + " (" + key.toUpperCase() + ")"}
                  aria-label={name}
                  aria-pressed={tool === name}
                  onClick={() => {
                    mode(name)
                    canvas.current?.focus()
                  }}
                >
                  <Icon />
                  <span>{name}</span>
                </button>
              ))}
            </div>
          )}
          {tool === "Connect" && (
            <div className="flex items-center gap-3 bg-card px-3 py-1 text-sm">
              <select aria-label="Cable type" value={cableType} onChange={(e) => cable(e.target.value)}>
                {CONNECTION_TYPES.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.label}
                  </option>
                ))}
              </select>
              {from ? "Choose destination" : "Choose source"}
            </div>
          )}
          <div
            ref={canvas}
            tabIndex={0}
            aria-label="Survey canvas"
            role="region"
            data-tool={active}
            className="survey-canvas"
            style={{
              backgroundSize:
                !angled && view.gridEnabled && zoom * view.gridSize > 11
                  ? `${view.gridSize * zoom}px ${view.gridSize * zoom}px`
                  : undefined,
              backgroundImage: angled || !view.gridEnabled || zoom * view.gridSize <= 11 ? "none" : undefined,
              backgroundPosition: `${panOffset.x}px ${panOffset.y}px`,
            }}
            onPointerDown={down}
            onPointerMove={move}
            onLostPointerCapture={() => (drag.current = null)}
            onKeyDown={(e) => {
              if (e.ctrlKey || e.metaKey || e.altKey) return
              if (e.key === "+" || e.key === "=") magnify(1.2)
              if (e.key === "-") magnify(1 / 1.2)
              if (e.key === "0") fitView()
              if (angled) return
              if (e.key === "Escape") mode("Select")
              if (e.key === "Delete" || e.key === "Backspace") remove()
              const next = tools.find((t) => t[1] === e.key)
              if (next) mode(next[0])
              if (e.key === "Enter" && (tool === "Note" || tool === "Region"))
                place(point(e.currentTarget.clientWidth / 2, e.currentTarget.clientHeight / 2))
            }}
          >
            <svg ref={svg} width="100%" height="100%" aria-label={p.name || "Survey"} role="img">
              <g transform={`translate(${panOffset.x} ${panOffset.y}) scale(${zoom})`}>
                <Drawing p={p} angled={angled} selected={selected || from} />
              </g>
            </svg>
            {!items.length && !p.canvas.backgroundImage && (
              <div className="empty-survey">
                <strong>Blank survey</strong>
                <br />
                Choose Plan or add equipment.
              </div>
            )}
          </div>
          <div className="mobile-hint" role="status">
            {hint}
          </div>
          <div className="survey-controls">
            {!angled && (
              <>
                <button
                  title="Grid"
                  aria-label="Grid"
                  aria-pressed={view.gridEnabled}
                  onClick={() => camera({ gridEnabled: !view.gridEnabled })}
                >
                  <Grid3X3 />
                </button>
                <button
                  title="Snap to grid"
                  aria-pressed={view.snapToGrid}
                  onClick={() => camera({ snapToGrid: !view.snapToGrid })}
                >
                  {view.snapToGrid && <Check />}Snap
                </button>
                <button
                  title="Lock pan"
                  aria-label="Lock pan"
                  aria-pressed={view.panLocked}
                  onClick={() => camera({ panLocked: !view.panLocked })}
                >
                  {view.panLocked ? <Lock /> : <Unlock />}
                </button>
              </>
            )}
            <span className="mx-auto truncate px-2" role="status">
              {hint}
            </span>
            {item && (
              <button className="inspect-mobile" onClick={() => inspect(item.id, true)}>
                Edit
              </button>
            )}
            <button aria-label="Zoom out" onClick={() => magnify(1 / 1.2)}>
              <Minus />
            </button>
            <output>{Number((zoom * 100).toFixed(1))}%</output>
            <button aria-label="Zoom in" onClick={() => magnify(1.2)}>
              <Plus />
            </button>
            <button onClick={fitView}>
              <Maximize />
              Fit
            </button>
          </div>
        </div>
      </div>
      {busy && (
        <div role="status" className="absolute inset-0 z-40 grid place-items-center bg-background/90">
          Reading file…
        </div>
      )}
    </section>
  )
}
