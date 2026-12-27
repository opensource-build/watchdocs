"use client"
import { Moon, Sun, Workflow, NotebookPen, PanelsTopLeft, ScanLine, Network } from "lucide-react"
import { useTheme } from "next-themes"
import { Button } from "@/components/ui/button"

export type ViewKey = "automation" | "preview" | "fastnote" | "diagram"
export type PreviewMode = "markdown" | "html"
const tabs = [
  ["diagram", "Survey", Network],
  ["preview", "Preview", PanelsTopLeft],
  ["fastnote", "Notes", NotebookPen],
  ["automation", "Automation", Workflow],
] as const
export function Navbar({
  view,
  onViewChange,
}: {
  view: ViewKey
  previewMode: PreviewMode
  onViewChange: (v: ViewKey, mode?: PreviewMode) => void
}) {
  const { resolvedTheme, setTheme } = useTheme()
  return (
    <header className="brand-bar">
      <div className="flex items-center gap-2 text-base font-semibold tracking-tight">
        <ScanLine className="text-teal-300" size={25} />
        WatchDocs
      </div>
      <nav aria-label="Workspace">
        {tabs.map(([key, title, Icon]) => (
          <button
            key={key}
            aria-current={view === key ? "page" : undefined}
            onClick={() => onViewChange(key)}
          >
            <Icon size={17} />
            {title}
          </button>
        ))}
      </nav>
      <Button
        size="icon"
        variant="ghost"
        aria-label="Toggle theme"
        onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
      >
        <Moon className="dark:hidden" />
        <Sun className="hidden dark:block" />
      </Button>
    </header>
  )
}
