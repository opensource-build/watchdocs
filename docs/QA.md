# Verification log

## Gate 0 · Clean baseline

GitHub opensource-build/watchdocs, main at b4d255901e6ebff2a7326a06ca1008738379971f, no local changes, no AGENTS.md. One App Router page at /, four client tools. No routes for database access or authentication. DEPLOYMENT.md describes proposed integration. The lock is npm v3 despite README's pnpm instructions. Package 1.0.0 stays unchanged.

Linux x64, Node 24.22.3, npm 11.19.1, Next 16.2.0, Chromium 156.0.8078.79. npm ci --ignore-scripts --no-audit --no-fund exited 0 (314 installed, npm update notice). npm test exited 1 (missing script), npm run lint 127 (no ESLint), node_modules/.bin/tsc --noEmit 0. npm run build exited 0 but explicitly skipped types. Standalone server with public and static copies on loopback. Both npm audit --json and its --omit=dev variant exited 1. See [reports](evidence/).

[Baseline captures](evidence/baseline/) cover automation, Markdown, HTML, Fast-Note and Playground at 1440×900, 1280×760 and 390×844. External requests blocked in the browser. Remote Markdown images produced resource errors. Radix warned about missing dialog descriptions. No uncaught page exception observed. First harness runs selected a tab behind a menu and tried navigation through a modal. Repeated using the HTML tab directly and Escape on the mobile inspector.

|Priority and audience|Observed behavior|Acceptance check|
|---|---|---|
|P0 installer|Diagram tools include device library, cable styling and animation, text, regions, plan upload, pan, zoom, grid, snap, inspector, JSON and SVG. Save only toasts. JSON omits plan, Open absent. Typing Site after PoE Switch left PoE SwitchS and focus on BODY.|Restore exact data and pixels via a clean context. Reject invalid files atomically. Drag and edit without focus loss.|
|P0 all|Navigation unmounts views, clear is immediate. Online and branch indicators are constants.|Keep drafts between tools. Warn before losing edits and confirm destructive operations.|
|P1 technician|Phone opens inspector over automation. Diagram shows one of five devices, reset does not fit.|Fit all, support zoom and selection, readable angled review of same geometry.|
|P1 documentation|Resizable Markdown/GFM and HTML source, font size, export and sharing. Raw rendering, remote examples, stacked phone layout overridden.|Isolate formatting, verify both modes, export and narrow layout.|
|P1 field survey|Rich note formatting, fonts, lists, alignment, HTML download and share. Placeholder refers to absent Clear.|Verify typed Thai, formatting, sharing fallback and saved HTML.|
|P1 technician|Typed automation graph, links, pan, zoom, variables, config, duplicate and delete. Save and Run only toasts.|Download a snapshot and show deterministic local simulation with error states.|
|P1 maintainer|Missing test/lint setup and mismatched documentation.|Reproduce production checks, advisory disposition and docs from clean source.|
