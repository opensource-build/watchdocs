import { noteFont, noteLines } from "./note-lines"
import { memo, useMemo, useSyncExternalStore } from "react"
import { center, matrix, project, route } from "@/lib/geometry"
import type { Project } from "@/lib/project"
import { DEVICE_CATALOG } from "./catalog"

const subscribe = () => () => {}
const NoteText = memo(function NoteText({ t }: { t: Project["textBoxes"][number] }) {
  // Canvas measurement becomes available after hydration.
  const ready = useSyncExternalStore(subscribe, () => true, () => false)
  const lines = useMemo(() => ready ? noteLines(t) : [], [ready, t])
  const x = t.textAlign === "center" ? t.width / 2 : t.textAlign === "right" ? t.width - t.padding : t.padding
  return (
    <svg width={t.width} height={t.height} overflow="hidden" pointerEvents="none">
      <title>{t.content}</title>
      <text
        fontWeight="400"
        fontSize={t.fontSize}
        textAnchor={t.textAlign === "center" ? "middle" : t.textAlign === "right" ? "end" : "start"}
        fill={t.textColor}
        xmlSpace="preserve"
      >
        {lines.map((line, i) => (
          <tspan key={i} x={x} y={t.padding + t.fontSize * (1 + 1.3 * i)}>
            {line}
          </tspan>
        ))}
      </text>
    </svg>
  )
})

const halo = {
  stroke: "#fff",
  strokeWidth: 5,
  paintOrder: "stroke" as const,
  strokeLinejoin: "round" as const,
}
export const Drawing = memo(function Drawing({
  p,
  angled,
  selected,
}: {
  p: Project
  angled: boolean
  selected?: string
}) {
  const plan = p.canvas.backgroundImage
  const transform = angled ? matrix : undefined
  const items = new Map(p.devices.filter((d) => d.visible).map((d) => [d.id, d]))
  const cables = p.connections.flatMap((c) => {
    const a = items.get(c.fromId),
      b = items.get(c.toId)
    return a && b ? [{ ...route(c, a, b), c }] : []
  })
  const handle = (id: string) => ({ "data-item": id, "data-selected": selected === id || undefined })
  return (
    <g
      data-drawing=""
      fontFamily={noteFont}
      fontSize="16"
      fontWeight="600"
      fill="#112e40"
    >
      <g transform={transform}>
        {plan && (
          <>
            {angled && <rect width={plan.width} height={plan.height} y={10} fill="#aac0cd" />}
            <rect width={plan.width} height={plan.height} fill="white" fillOpacity=".5" />
            <image
              href={plan.src}
              width={plan.width}
              height={plan.height}
              opacity={p.canvas.backgroundOpacity}
            />
          </>
        )}
        {p.regions.map((r) => (
          <g key={r.id} {...handle(r.id)}>
            <rect
              x={r.x}
              y={r.y}
              width={r.width}
              height={r.height}
              fill={r.fillColor}
              stroke={r.strokeColor}
              strokeWidth={r.strokeWidth}
              strokeDasharray={r.strokeStyle === "dashed" ? "8 5" : undefined}
            />
          </g>
        ))}
        {cables.map(({ path, c }) => (
          <g key={c.id} {...handle(c.id)}>
            <path d={path} fill="none" stroke="transparent" strokeWidth="18" />
            <path d={path} fill="none" stroke="#fff" strokeWidth={c.lineWidth + 3} />
            <path
              d={path}
              fill="none"
              stroke={c.color}
              strokeWidth={c.lineWidth}
              strokeLinejoin="round"
              strokeDasharray={
                c.lineStyle === "dashed" ? "9 5" : c.lineStyle === "dotted" ? "2 4" : undefined
              }
            />
            {c.animated && (
              <circle r="5" fill={c.color} stroke="white">
                <animateMotion dur={3 / c.animationSpeed + "s"} repeatCount="indefinite" path={path} />
              </circle>
            )}
          </g>
        ))}
      </g>
      {p.regions.map((r) => {
        const { x, y } = project(r, angled)
        return (
          <text key={r.id} {...handle(r.id)} x={x + 4} y={y - 6} fontSize="14" {...halo}>
            {r.name}
          </text>
        )
      })}
      {cables.map(({ label, c }) => {
        const { x, y } = project(label, angled)
        return (
          <text key={c.id} {...handle(c.id)} x={x} y={y - 10} textAnchor="middle" fontSize="15" {...halo}>
            {c.label}
          </text>
        )
      })}
      {p.textBoxes.map((t) => {
        const { x, y } = project(t, angled)
        return (
          <g key={t.id} {...handle(t.id)} transform={`translate(${x} ${y})`}>
            <rect
              width={t.width}
              height={t.height}
              rx={t.borderRadius}
              fill={t.backgroundType === "transparent" ? "transparent" : t.backgroundColor}
              stroke={t.borderColor}
              strokeWidth={t.borderWidth}
            />
            <NoteText t={t} />
          </g>
        )
      })}
      {[...items.values()]
        .sort((a, b) => a.zIndex - b.zIndex)
        .map((d) => {
          const Icon = (DEVICE_CATALOG.find((i) => i.type === d.type) ?? DEVICE_CATALOG[0]).icon
          const { x, y } = project(center(d), angled)
          const w = d.width,
            h = d.height,
            size = Math.min(w, h) * 0.68
          return (
            <g key={d.id} data-device={d.id} {...handle(d.id)} transform={`translate(${x} ${y})`}>
              <g transform={`rotate(${d.rotation})`}>
                <rect
                  x={-w / 2 + 2}
                  y={-h / 2 + 4}
                  width={w}
                  height={h}
                  rx={8}
                  fill="#193449"
                  opacity=".17"
                />
                {angled && (
                  <rect x={-w / 2} y={-h / 2 - 11} width={w} height={h + 11} rx={7} fill="#203649" />
                )}
                <rect
                  x={-w / 2}
                  y={-h / 2 - (angled ? 12 : 0)}
                  width={w}
                  height={h}
                  rx={7}
                  fill={d.color}
                  stroke="white"
                  strokeWidth="2"
                />
                <g transform={`translate(${-size / 2} ${-size / 2 - (angled ? 12 : 0)})`}>
                  <Icon size={size} color={d.iconColor} />
                </g>
              </g>
              <text textAnchor="middle" y={h / 2 + 19} {...halo}>
                {d.label}
              </text>
            </g>
          )
        })}
    </g>
  )
})

export function snapshot(svg: SVGSVGElement) {
  const scene = svg.querySelector<SVGGElement>("[data-drawing]")!
  const b = scene.getBBox(),
    pad = 24
  const copy = svg.cloneNode(false) as SVGSVGElement
  copy.removeAttribute("class")
  copy.setAttribute("viewBox", [b.x - pad, b.y - pad, b.width + 2 * pad, b.height + 2 * pad].join(" "))
  copy.setAttribute("width", String(Math.ceil(b.width + pad * 2)))
  copy.setAttribute("height", String(Math.ceil(b.height + pad * 2)))
  copy.appendChild(scene.cloneNode(true))
  copy.querySelectorAll("[data-selected]").forEach((el) => el.removeAttribute("data-selected"))
  copy.querySelectorAll("animateMotion").forEach((el) => el.parentElement?.remove())
  return new Blob([new XMLSerializer().serializeToString(copy)], { type: "image/svg+xml" })
}
