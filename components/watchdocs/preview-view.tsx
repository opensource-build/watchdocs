"use client"

import { useEffect, useMemo, useState } from "react"
import { Code2, Download, Eye, FileText, Minus, Plus, Share2 } from "lucide-react"
import { Button } from "@/components/ui/button"

import { Textarea } from "@/components/ui/textarea"
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from "@/components/ui/resizable"

import { toast } from "sonner"
import { cn } from "@/lib/utils"
import { formatted } from "@/lib/formatting"
import { download } from "@/lib/files"
const INITIAL_MARKDOWN = `# East Annex / Handover

**Level 01** · Camera schedule

| Device | Port | Location |
| --- | --- | --- |
| CAM-01 | P08 | กล้องหน้าประตู |
| CAM-02 | P09 | Meeting room |
| AP-01 | P10 | Studio |

## Commissioning
1. Label both ends of each cable.
2. Verify the PoE budget at SW-01.
3. Confirm the recording schedule.

> Leave a 2 m service loop above reception.`

const INITIAL_HTML = `<article>
  <h1>Camera schedule</h1>
  <p>East Annex · Level 01</p>
  <hr>
  <h2>CAM-01 · กล้องหน้าประตู</h2>
  <p>Switch <strong>SW-01</strong> / P08</p>
  <h2>CAM-02 · Meeting room</h2>
  <p>Switch <strong>SW-01</strong> / P09</p>
  <blockquote>Confirm coverage before sign-off.</blockquote>
</article>`

export function PreviewView({
  mode,
  onModeChange,
  onDirtyChange,
}: {
  mode: "markdown" | "html"
  onModeChange: (m: "markdown" | "html") => void
  onDirtyChange: (dirty: boolean) => void
}) {
  const [markdown, setMarkdown] = useState(INITIAL_MARKDOWN)
  const [html, setHtml] = useState(INITIAL_HTML)
  const [fontSize, setFontSize] = useState(14)

  const value = mode === "markdown" ? markdown : html
  const onChange = mode === "markdown" ? setMarkdown : setHtml

  useEffect(() => {
    onDirtyChange(markdown !== INITIAL_MARKDOWN || html !== INITIAL_HTML)
  }, [markdown, html, onDirtyChange])

  const handleExport = () => {
    const ext = mode === "markdown" ? "md" : "html"
    const source =
      mode === "html"
        ? '<!doctype html><meta charset="utf-8"><title>WatchDocs</title>' + formatted(value)
        : value
    try {
      download(
        new Blob([source], { type: mode === "html" ? "text/html" : "text/markdown" }),
        "watchdocs-preview." + ext,
      )
      toast.success("Download requested")
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Download failed.")
    }
  }

  const handleShare = async () => {
    try {
      if (navigator.share) {
        await navigator.share({
          title: "WatchDocs Preview",
          text: value,
        })
      } else {
        await navigator.clipboard.writeText(value)
        toast.success("Copied content to clipboard")
      }
    } catch {
      toast.error("Unable to share")
    }
  }

  return (
    <div className="flex h-full w-full flex-col">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-2 border-b border-border bg-card/60 px-3 py-2 backdrop-blur">
        <div className="modes">
          <button aria-pressed={mode === "markdown"} onClick={() => onModeChange("markdown")}>
            <FileText />
            Markdown
          </button>
          <button aria-pressed={mode === "html"} onClick={() => onModeChange("html")}>
            <Code2 />
            HTML
          </button>
        </div>
        {/* Middle: font size */}
        <div className="mx-auto flex items-center gap-1 rounded-md border border-border bg-background/60 px-1 py-0.5">
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7"
            onClick={() => setFontSize((s) => Math.max(10, s - 1))}
            aria-label="Decrease font size"
          >
            <Minus className="h-3.5 w-3.5" />
          </Button>
          <span className="w-12 text-center font-mono text-xs tabular-nums">{fontSize}px</span>
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7"
            onClick={() => setFontSize((s) => Math.min(28, s + 1))}
            aria-label="Increase font size"
          >
            <Plus className="h-3.5 w-3.5" />
          </Button>
        </div>

        {/* Right: actions */}
        <div className="flex items-center gap-1.5">
          <Button variant="outline" size="sm" className="h-8 gap-1.5" onClick={handleExport}>
            <Download className="h-3.5 w-3.5" />
            {mode === "html" ? "Export filtered HTML" : "Export"}
          </Button>
          <Button size="sm" className="h-8 gap-1.5" onClick={handleShare}>
            <Share2 className="h-3.5 w-3.5" />
            Share source
          </Button>
        </div>
      </div>

      {/* Split panes */}
      <div className="min-h-0 flex-1">
        <div className="hidden h-full md:block">
          <ResizablePanelGroup direction="horizontal">
            <ResizablePanel defaultSize={50} minSize={25}>
              <EditorPane value={value} onChange={onChange} fontSize={fontSize} mode={mode} />
            </ResizablePanel>
            <ResizableHandle withHandle />
            <ResizablePanel defaultSize={50} minSize={25}>
              <PreviewPane content={value} mode={mode} fontSize={fontSize} />
            </ResizablePanel>
          </ResizablePanelGroup>
        </div>

        {/* Mobile: stacked */}
        <div className="flex h-full flex-col md:hidden">
          <div className="h-1/2 min-h-0 border-b border-border">
            <EditorPane value={value} onChange={onChange} fontSize={fontSize} mode={mode} />
          </div>
          <div className="h-1/2 min-h-0">
            <PreviewPane content={value} mode={mode} fontSize={fontSize} />
          </div>
        </div>
      </div>
    </div>
  )
}

function EditorPane({
  value,
  onChange,
  fontSize,
  mode,
}: {
  value: string
  onChange: (v: string) => void
  fontSize: number
  mode: "markdown" | "html"
}) {
  return (
    <div className="flex h-full flex-col bg-background">
      <div className="flex items-center justify-between border-b border-border px-3 py-1.5">
        <div className="flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
          <Code2 className="h-3 w-3" />
          Editor · {mode}
        </div>
        <span className="font-mono text-[10px] text-muted-foreground">{value.length} chars</span>
      </div>
      <Textarea
        aria-label="Document source"
        maxLength={100000}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={cn(
          "min-h-0 flex-1 resize-none rounded-none border-0 bg-transparent font-mono shadow-none focus-visible:ring-0",
          "thin-scrollbar",
        )}
        style={{ fontSize: `${fontSize}px`, lineHeight: 1.6 }}
        spellCheck={false}
      />
    </div>
  )
}

function PreviewPane({
  content,
  mode,
  fontSize,
}: {
  content: string
  mode: "markdown" | "html"
  fontSize: number
}) {
  const html = useMemo(() => formatted(content, mode === "markdown"), [content, mode])
  return (
    <div className="flex h-full flex-col bg-card/30">
      <div className="flex items-center gap-1.5 border-b border-border px-3 py-1.5 font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
        <Eye className="h-3 w-3" />
        Rendered · filtered HTML
      </div>
      <div tabIndex={0} role="region" aria-label="Rendered document" className="min-h-0 flex-1 overflow-auto">
        <div className="prose-preview break-words p-6" style={{ fontSize: `${fontSize}px`, lineHeight: 1.6 }}>
          <div
            dangerouslySetInnerHTML={{ __html: html }}
            onClick={(event) => {
              const link = (event.target as Element).closest("a")
              if (link) {
                event.preventDefault()
                if (link.href) window.open(link.href, "_blank", "noopener,noreferrer")
              }
            }}
          />
        </div>
      </div>
      <style jsx>{`
        .prose-preview :global(h1) {
          font-size: 1.6em;
          font-weight: 700;
          margin: 0.4em 0 0.4em;
          color: var(--foreground);
        }
        .prose-preview :global(h2) {
          font-size: 1.3em;
          font-weight: 600;
          margin: 0.8em 0 0.4em;
          color: var(--foreground);
        }
        .prose-preview :global(h3) {
          font-size: 1.1em;
          font-weight: 600;
          margin: 0.6em 0 0.3em;
        }
        .prose-preview :global(p) {
          margin: 0.5em 0;
          color: var(--foreground);
        }
        .prose-preview :global(ul) {
          list-style: disc;
          padding-left: 1.25rem;
          margin: 0.5em 0;
        }
        .prose-preview :global(ol) {
          list-style: decimal;
          padding-left: 1.25rem;
          margin: 0.5em 0;
        }
        .prose-preview :global(li) {
          margin: 0.15em 0;
        }
        .prose-preview :global(code) {
          font-family: var(--font-mono);
          background: var(--muted);
          padding: 0.1em 0.35em;
          border-radius: 4px;
          font-size: 0.9em;
        }
        .prose-preview :global(pre) {
          background: var(--muted);
          padding: 0.75rem;
          border-radius: 8px;
          overflow-x: auto;
          border: 1px solid var(--border);
        }
        .prose-preview :global(pre code) {
          background: transparent;
          padding: 0;
        }
        .prose-preview :global(blockquote) {
          border-left: 3px solid var(--primary);
          padding-left: 0.75rem;
          color: var(--muted-foreground);
          font-style: italic;
          margin: 0.5em 0;
        }
        .prose-preview :global(hr) {
          border: 0;
          border-top: 1px solid var(--border);
          margin: 1em 0;
        }
        .prose-preview :global(a) {
          color: var(--primary);
          text-decoration: underline;
        }
        .prose-preview :global(strong) {
          font-weight: 700;
        }
        .prose-preview :global(em) {
          font-style: italic;
        }
        .prose-preview :global(img) {
          display: inline-block;
          margin: 0 4px 4px 0;
          vertical-align: middle;
        }
      `}</style>
    </div>
  )
}
