import { useState } from "react"
import { Search, Plus } from "lucide-react"
import { DEVICE_CATALOG, type DeviceType } from "./catalog"

export function Library({ add }: { add: (d: DeviceType) => void }) {
  const [query, set] = useState("")
  const list = DEVICE_CATALOG.filter((d) =>
    (d.label + " " + d.category).toLowerCase().includes(query.trim().toLowerCase()),
  )
  return (
    <>
      <label className="mb-3 flex items-center gap-2 rounded-md border bg-background px-2">
        <Search size={16} />
        <input
          aria-label="Search equipment"
          className="h-9 w-full text-sm"
          type="search"
          placeholder="Find equipment"
          value={query}
          onChange={(e) => set(e.target.value)}
        />
      </label>
      {!list.length && <p className="text-sm">No matching equipment</p>}
      {[...new Set(list.map((d) => d.category))].map((category) => (
        <div key={category}>
          <h3 className="survey-kicker">{category}</h3>
          {list
            .filter((d) => d.category === category)
            .map(({ icon: Icon, ...d }) => (
              <button className="equipment-row" key={d.id} onClick={() => add({ ...d, icon: Icon })}>
                <Icon size={22} color="currentColor" />
                {d.label}
                <Plus size={15} className="ml-auto" />
              </button>
            ))}
        </div>
      ))}
    </>
  )
}
