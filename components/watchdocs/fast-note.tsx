"use client"

import { useEffect, useRef, useState } from "react"
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  Bold,
  Italic,
  List,
  ListOrdered,
  Minus,
  Plus,
  Save,
  Share2,
  Underline,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { formatted } from "@/lib/formatting"
import { download } from "@/lib/files"
import { toast } from "sonner"
import { cn } from "@/lib/utils"

const FONT_OPTIONS = [
  { label: "Sarabun", value: "var(--font-sarabun), 'Sarabun', sans-serif" },
  { label: "Prompt", value: "var(--font-prompt), 'Prompt', sans-serif" },
  { label: "Inter", value: "Inter, system-ui, sans-serif" },
  { label: "Arial", value: "Arial, Helvetica, sans-serif" },
  { label: "Serif", value: "Georgia, 'Times New Roman', serif" },
  { label: "Mono", value: "var(--font-mono), monospace" },
]
const INITIAL_NOTE = `<h2>East Annex · Survey log</h2>
<p>Level 01 / First inspection</p><hr>
<h3>Entry cameras</h3>
<p><b>CAM-01 กล้องหน้าประตู</b> · Route through the east hall to SW-01, port P08.</p>
<p>CAM-02 · Confirm the meeting room bracket position.</p>
<h3>Before handover</h3>
<ul><li>Label both ends of each run.</li><li>Check PoE load and record spare capacity.</li><li>Leave a 2 m loop above reception.</li></ul>`
const INITIAL_FONT_SIZE = 16

export function FastNote({ onDirtyChange }: { onDirtyChange: (dirty: boolean) => void }) {
  const editorRef = useRef<HTMLDivElement>(null)
  const initialized = useRef(false)
  const [fontFamily, setFontFamily] = useState(FONT_OPTIONS[0].value)
  const [fontSize, setFontSize] = useState(INITIAL_FONT_SIZE)
  const [content, setContent] = useState(INITIAL_NOTE)
  const baseline = useRef(
    JSON.stringify({ content: INITIAL_NOTE, fontFamily: FONT_OPTIONS[0].value, fontSize: INITIAL_FONT_SIZE }),
  )
  const [align, setAlign] = useState<"left" | "center" | "right">("left")
  const [active, setActive] = useState({ bold: false, italic: false, underline: false })

  // initialize content once
  useEffect(() => {
    if (editorRef.current && !initialized.current) {
      initialized.current = true
      editorRef.current.innerHTML = INITIAL_NOTE
      const initialContent = editorRef.current.innerHTML
      baseline.current = JSON.stringify({
        content: initialContent,
        fontFamily: FONT_OPTIONS[0].value,
        fontSize: INITIAL_FONT_SIZE,
      })
      setContent(initialContent)
    }
  }, [])

  useEffect(() => {
    const current = JSON.stringify({ content, fontFamily, fontSize })
    onDirtyChange(current !== baseline.current)
  }, [content, fontFamily, fontSize, onDirtyChange])

  const syncContent = () => setContent(editorRef.current?.innerHTML ?? "")

  const exec = (cmd: string, value?: string) => {
    editorRef.current?.focus()
    document.execCommand(cmd, false, value)
    syncContent()
    refreshActive()
  }

  const resizeFont = (delta: number) => {
    const next = Math.max(10, Math.min(36, fontSize + delta))
    if (next === fontSize) return
    setFontSize(next)
  }

  const refreshActive = () => {
    const center = document.queryCommandState("justifyCenter")
    setAlign(center ? "center" : document.queryCommandState("justifyRight") ? "right" : "left")
    setActive({
      bold: document.queryCommandState("bold"),
      italic: document.queryCommandState("italic"),
      underline: document.queryCommandState("underline"),
    })
  }

  const handleAlign = (a: "left" | "center" | "right") => {
    exec(a === "left" ? "justifyLeft" : a === "center" ? "justifyCenter" : "justifyRight")
  }

  const handleSave = () => {
    const copy = editorRef.current?.cloneNode(true) as HTMLDivElement | undefined
    if (!copy) return
    // Keep paragraph alignment without allowing arbitrary CSS through the HTML filter.
    copy.querySelectorAll<HTMLElement>("[style]").forEach((block) => {
      const direction = block.style.textAlign
      if (["left", "center", "right"].includes(direction)) block.setAttribute("align", direction)
    })
    const html = formatted(copy.innerHTML)
    const blob = new Blob(
      [
        `<!doctype html><html><head><meta charset="utf-8"><title>Fast-Note</title>
<style>[align=left]{text-align:left}[align=center]{text-align:center}[align=right]{text-align:right}</style>
</head><body style="font-family:${fontFamily.replace(/^var\([^)]+\), /, "")};font-size:${fontSize}px;text-align:left;padding:2rem;">${html}</body></html>`,
      ],
      { type: "text/html" },
    )
    try {
      download(blob, "watchdocs-note.html")
      toast.success("HTML download requested")
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Download failed.")
    }
  }

  const handleShare = async () => {
    const text = editorRef.current?.innerText ?? ""
    try {
      if (navigator.share) {
        await navigator.share({ title: "WatchDocs Fast-Note", text })
      } else {
        await navigator.clipboard.writeText(text)
        toast.success("Note copied to clipboard")
      }
    } catch {
      toast.error("Unable to share")
    }
  }

  return (
    <div className="flex h-full w-full flex-col bg-background">
      {/* Toolbar */}
      <div className="sticky top-0 z-10 flex flex-wrap items-center gap-1.5 border-b border-border bg-card/80 px-2 py-2 backdrop-blur md:gap-2 md:px-4">
        {/* Font family */}
        <Select value={fontFamily} onValueChange={setFontFamily}>
          <SelectTrigger aria-label="Note font" className="h-8 w-[110px] text-xs md:w-[140px]">
            <SelectValue placeholder="Font" />
          </SelectTrigger>
          <SelectContent>
            {FONT_OPTIONS.map((f) => (
              <SelectItem key={f.value} value={f.value} style={{ fontFamily: f.value }}>
                {f.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {/* Font size */}
        <div className="flex items-center gap-0.5 rounded-md border border-border bg-background/60 px-1 py-0.5">
          <Button
            variant="ghost"
            size="icon"
            className="h-6 w-6"
            onClick={() => resizeFont(-1)}
            aria-label="Decrease font size"
          >
            <Minus className="h-3 w-3" />
          </Button>
          <span className="w-8 text-center font-mono text-[11px] tabular-nums">{fontSize}</span>
          <Button
            variant="ghost"
            size="icon"
            className="h-6 w-6"
            onClick={() => resizeFont(1)}
            aria-label="Increase font size"
          >
            <Plus className="h-3 w-3" />
          </Button>
        </div>

        <div className="hidden h-5 w-px bg-border md:block" />

        {/* Formatting */}
        <ToolbarToggle
          active={active.bold}
          onClick={() => exec("bold")}
          label="Bold"
          icon={<Bold className="h-3.5 w-3.5" />}
        />
        <ToolbarToggle
          active={active.italic}
          onClick={() => exec("italic")}
          label="Italic"
          icon={<Italic className="h-3.5 w-3.5" />}
        />
        <ToolbarToggle
          active={active.underline}
          onClick={() => exec("underline")}
          label="Underline"
          icon={<Underline className="h-3.5 w-3.5" />}
        />

        <div className="hidden h-5 w-px bg-border md:block" />

        {/* Alignment */}
        <ToolbarToggle
          active={align === "left"}
          onClick={() => handleAlign("left")}
          label="Align left"
          icon={<AlignLeft className="h-3.5 w-3.5" />}
        />
        <ToolbarToggle
          active={align === "center"}
          onClick={() => handleAlign("center")}
          label="Align center"
          icon={<AlignCenter className="h-3.5 w-3.5" />}
        />
        <ToolbarToggle
          active={align === "right"}
          onClick={() => handleAlign("right")}
          label="Align right"
          icon={<AlignRight className="h-3.5 w-3.5" />}
        />

        <div className="hidden h-5 w-px bg-border md:block" />

        <ToolbarToggle
          active={false}
          onClick={() => exec("insertUnorderedList")}
          label="Bulleted list"
          icon={<List className="h-3.5 w-3.5" />}
        />
        <ToolbarToggle
          active={false}
          onClick={() => exec("insertOrderedList")}
          label="Numbered list"
          icon={<ListOrdered className="h-3.5 w-3.5" />}
        />

        <Button
          size="sm"
          variant="outline"
          onClick={() => {
            const editor = editorRef.current
            if (!editor || !confirm("Clear this note? Save a copy first.")) return
            editor.replaceChildren()
            editor.focus()
            editor.dispatchEvent(new Event("input", { bubbles: true }))
            setAlign("left")
            refreshActive()
          }}
        >
          Clear note
        </Button>
        <div className="ml-auto hidden items-center gap-2 font-mono text-[11px] text-muted-foreground md:flex">
          <span className="h-1.5 w-1.5 rounded-full bg-primary" />
          Session draft
        </div>
      </div>

      {/* Document area */}
      <div
        tabIndex={0}
        role="region"
        aria-label="Note page"
        className="min-h-0 flex-1 overflow-auto thin-scrollbar"
      >
        <div className="mx-auto w-full max-w-3xl px-3 py-4 md:px-8 md:py-10">
          <div className="rounded-lg border border-border bg-card shadow-sm">
            <div
              ref={editorRef}
              contentEditable
              role="textbox"
              aria-label="Field notes"
              aria-multiline="true"
              onInput={syncContent}
              onPaste={(e) => {
                e.preventDefault()
                document.execCommand("insertText", false, e.clipboardData.getData("text/plain"))
                syncContent()
              }}
              onDrop={(e) => e.preventDefault()}
              suppressContentEditableWarning
              onKeyUp={refreshActive}
              onMouseUp={refreshActive}
              className={cn(
                "min-h-[60vh] w-full rounded-lg px-5 py-6 outline-none md:min-h-[70vh] md:px-10 md:py-12",
              )}
              style={{
                fontFamily,
                fontSize: `${fontSize}px`,
                lineHeight: 1.6,
                textAlign: "left",
              }}
            />
          </div>
          <div className="mt-3 px-1 font-mono text-[11px] text-muted-foreground">
            Paste as plain text. Save a formatted HTML copy before leaving.
          </div>
        </div>
      </div>

      {/* Document actions */}
      <div className="flex justify-center border-t bg-card p-2">
        <div className="flex items-center gap-2">
          <Button size="sm" variant="ghost" className="h-9 gap-2 px-3" onClick={handleSave}>
            <Save className="h-4 w-4" />
            <span className="hidden sm:inline">Save to Device</span>
            <span className="sm:hidden">Save</span>
          </Button>
          <div className="h-5 w-px bg-border" />
          <Button size="sm" className="h-9 gap-2 px-3" onClick={handleShare}>
            <Share2 className="h-4 w-4" />
            <span className="hidden sm:inline">Share Note</span>
            <span className="sm:hidden">Share</span>
          </Button>
        </div>
      </div>
    </div>
  )
}

function ToolbarToggle({
  active,
  onClick,
  label,
  icon,
}: {
  active: boolean
  onClick: () => void
  label: string
  icon: React.ReactNode
}) {
  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      aria-label={label}
      aria-pressed={active}
      onMouseDown={(e) => e.preventDefault()}
      onClick={onClick}
      className={cn(
        "h-8 w-8",
        active && "border border-primary/40 bg-primary/10 text-primary hover:bg-primary/15",
      )}
    >
      {icon}
    </Button>
  )
}
