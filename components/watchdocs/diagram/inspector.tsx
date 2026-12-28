import { Copy, Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { CONNECTION_TYPES } from "./catalog"
import type { Item } from "@/lib/project"

type Props = { item: Item; change: (item: Item) => void; remove: () => void; duplicate: () => void }
function Numeric({
  label,
  value,
  min,
  max,
  set,
  step = 1,
}: {
  label: string
  value: number
  min: number
  max: number
  set: (n: number) => void
  step?: number
}) {
  return (
    <label>
      {label}
      <input
        type="number"
        min={min}
        max={max}
        step={step}
        key={value}
        defaultValue={value}
        onKeyDown={(e) => {
          if (e.key === "Enter") e.currentTarget.blur()
        }}
        onBlur={(e) => {
          const n = e.target.valueAsNumber
          if (Number.isFinite(n) && n >= min && n <= max) set(n)
          else e.target.value = String(value)
        }}
      />
    </label>
  )
}
export function Inspector({ item: i, change, remove, duplicate }: Props) {
  const field = (key: string, label: string, value: string, multi = false) => {
    const attrs = {
      value,
      maxLength: multi ? 4096 : 160,
      onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
        change({ ...i, [key]: e.target.value }),
    }
    return (
      <label>
        {label}
        {multi ? <textarea rows={5} {...attrs} /> : <input {...attrs} />}
      </label>
    )
  }
  const num = (key: string, label: string, value: number, min = 0, max = 16384, step = 1) => (
    <Numeric
      label={label}
      value={value}
      min={min}
      max={max}
      step={step}
      set={(v) => change({ ...i, [key]: v })}
    />
  )
  const color = (key: string, label: string, value: string) => (
    <label>
      {label}
      <input type="color" value={value} onChange={(e) => change({ ...i, [key]: e.target.value })} />
    </label>
  )
  const option = (key: string, label: string, value: string, choices: string[]) => (
    <label>
      {label}
      <select value={value} onChange={(e) => change({ ...i, [key]: e.target.value })}>
        {choices.map((c) => (
          <option key={c}>{c}</option>
        ))}
      </select>
    </label>
  )
  const toggle = (key: string, label: string, checked: boolean) => (
    <label className="flex items-center gap-2">
      <input type="checkbox" checked={checked} onChange={(e) => change({ ...i, [key]: e.target.checked })} />
      {label}
    </label>
  )
  return (
    <div className="survey-fields">
      {"label" in i && field("label", "Label", i.label)}
      {"content" in i && field("content", "Note", i.content, true)}
      {"name" in i && field("name", "Region name", i.name)}
      {"x" in i && (
        <div className="grid grid-cols-2 gap-2">
          {num("x", "X", i.x, -100000, 100000)}
          {num("y", "Y", i.y, -100000, 100000)}
          {num("width", "Width", i.width, 12)}
          {num("height", "Height", i.height, 12)}
        </div>
      )}
      {"properties" in i && (
        <>
          {Object.entries({
            ip: "IP address",
            mac: "MAC address",
            model: "Model",
            notes: "Device notes",
          }).map(([key, title]) => {
            const attrs = {
              value: i.properties[key] ?? "",
              maxLength: 4096,
              onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
                change({ ...i, properties: { ...i.properties, [key]: e.target.value } }),
            }
            return (
              <label key={key}>
                {title}
                {key === "notes" ? <textarea {...attrs} /> : <input {...attrs} />}
              </label>
            )
          })}
          <div className="grid grid-cols-2 gap-2">
            {num("rotation", "Rotation °", i.rotation, 0, 360)}
            {color("color", "Color", i.color)}
          </div>
          {toggle("visible", "Visible", i.visible)}
        </>
      )}
      {"fromId" in i && (
        <>
          <label>
            Type
            <select
              value={i.connectionType}
              onChange={(e) => {
                const t = CONNECTION_TYPES.find((t) => t.id === e.target.value)!
                change({ ...i, connectionType: t.id, color: t.color, lineStyle: t.defaultStyle })
              }}
            >
              {CONNECTION_TYPES.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.label}
                </option>
              ))}
            </select>
          </label>
          {option("routingType", "Routing", i.routingType, ["straight", "orthogonal", "curved"])}
          {option("lineStyle", "Style", i.lineStyle, ["solid", "dotted", "dashed"])}
          {num("lineWidth", "Line width", i.lineWidth, 0.5, 12, 0.5)}
          {num("labelPosition", "Label position", i.labelPosition, 0, 1, 0.05)}
          {color("color", "Color", i.color)}
          {toggle("animated", "Animate flow", i.animated)}
          {i.animated && num("animationSpeed", "Speed", i.animationSpeed, 0.1, 5, 0.1)}
        </>
      )}
      {"content" in i && (
        <>
          {option("backgroundType", "Background", i.backgroundType, [
            "solid",
            "transparent",
            ...(i.backgroundType === "gradient" ? ["gradient"] : []),
          ])}
          {color("backgroundColor", "Fill", i.backgroundColor)}
          {color("textColor", "Text", i.textColor)}
          {num("fontSize", "Font size", i.fontSize, 8, 72)}
          {option("textAlign", "Align", i.textAlign, ["left", "center", "right"])}
        </>
      )}
      {"strokeColor" in i && (
        <>
          <label>
            Region color
            <input
              type="color"
              value={i.strokeColor}
              onChange={(e) =>
                change({ ...i, strokeColor: e.target.value, fillColor: e.target.value + "20" })
              }
            />
          </label>
          {option("strokeStyle", "Border", i.strokeStyle, ["solid", "dashed"])}
        </>
      )}
      {"locked" in i && toggle("locked", "Lock dragging", i.locked)}
      <div className="flex gap-2 border-t pt-3">
        {"properties" in i && (
          <Button size="sm" variant="outline" onClick={duplicate}>
            <Copy />
            Duplicate
          </Button>
        )}
        <Button size="sm" variant="destructive" onClick={remove}>
          <Trash2 />
          Delete
        </Button>
      </div>
    </div>
  )
}
