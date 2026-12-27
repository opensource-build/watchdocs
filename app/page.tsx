"use client"
import { Activity, useEffect, useState } from "react"
import dynamic from "next/dynamic"
import { Navbar, type ViewKey } from "@/components/watchdocs/navbar"
import { PlaygroundDiagram } from "@/components/watchdocs/playground-diagram"

const loading = () => (
  <p className="p-4" role="status">
    Opening tool…
  </p>
)
const Automation = dynamic(
  () => import("@/components/watchdocs/automation-playground").then((m) => m.AutomationPlayground),
  { loading },
)
const Preview = dynamic(() => import("@/components/watchdocs/preview-view").then((m) => m.PreviewView), {
  loading,
  ssr: false,
})
const Notes = dynamic(() => import("@/components/watchdocs/fast-note").then((m) => m.FastNote), {
  loading,
  ssr: false,
})

export default function Page() {
  const [view, set] = useState<ViewKey>("diagram")
  const [visited, visit] = useState(new Set<ViewKey>())
  const [format, mode] = useState<"markdown" | "html">("markdown")
  const [edited, dirty] = useState(false)
  useEffect(() => {
    if (!edited) return
    const warn = (e: BeforeUnloadEvent) => {
      e.preventDefault()
      e.returnValue = true
    }
    window.addEventListener("beforeunload", warn)
    return () => window.removeEventListener("beforeunload", warn)
  }, [edited])
  const display = (key: ViewKey) => (view === key ? "visible" : "hidden")
  return (
    <div className="flex h-dvh flex-col overflow-hidden">
      <Navbar
        view={view}
        previewMode={format}
        onViewChange={(v, m) => {
          set(v)
          visit((prev) => new Set([...prev, v]))
          if (m) mode(m)
        }}
      />
      <main className="relative flex-1 overflow-hidden" onInput={() => dirty(true)}>
        <h1 className="sr-only">WatchDocs engineering workspace</h1>
        <Activity mode={display("diagram")}>
          <PlaygroundDiagram onEdit={() => dirty(true)} />
        </Activity>
        {visited.has("automation") && (
          <Activity mode={display("automation")}>
            <Automation onEdit={() => dirty(true)} />
          </Activity>
        )}
        {visited.has("preview") && (
          <Activity mode={display("preview")}>
            <Preview mode={format} onModeChange={mode} />
          </Activity>
        )}
        {visited.has("fastnote") && (
          <Activity mode={display("fastnote")}>
            <Notes />
          </Activity>
        )}
      </main>
      <footer className="flex justify-between border-t bg-card px-3 py-1 text-xs text-muted-foreground">
        <span>Session only · save before leaving</span>
        <span>{view === "automation" ? "Simulation only" : "Local files"}</span>
      </footer>
    </div>
  )
}
