# Verification log

## WatchDocs v2.0.0

### Final implementation · 2026-12-30 UTC

The Issue #6 documentation worktree uses verified implementation commit `af96660663221ef898db78a1b2c264b820852656`, after `6805f0a` (unsaved changes), `f993d6e` (simulation state), `44691fe` (dependency cleanup) and `af96660` (Docker origin). The checks below apply to those source revisions. Counts in earlier sections describe the runs at those checkpoints.

| Check | Result at implementation base | Coverage |
| --- | --- | --- |
| Static checks and production build | Typecheck, lint and build passed | Default origin, standalone output |
| Node tests | 26 passed | Project schema and geometry, discovery validation, then-current gallery contract |
| Chromium production E2E | 57 passed | 28 unsaved-state cases, 11 simulation cases and 18 workspace cases, including WCAG checks at 1440, 1280, 390 and 320 px |
| Rootless Docker and Compose | 9 passed | Build with unset, empty and HTTPS origins, rebuild to private, reject invalid origins, verify runtime overrides, crawler responses and Compose interpolation |
| npm advisories | 0 reported for the full tree and production | 2026-12-30 registry audit against the candidate lockfile |

Docker exercised Node 24 Alpine containers on Linux amd64 with no network, published ports or mounts. The final image ran healthy as UID 1001. Public and private cases checked metadata, canonical and social URLs, robots.txt, sitemap.xml and llms.txt. The Compose template was rendered and validated. This evidence covers isolated container execution and Compose configuration.

### Dependency cleanup · 2026-12-29 UTC

The clean baseline at `f993d6e` and cleanup at `44691fe` used the locked packages and production builds. These are filesystem and build output measurements.

| Metric | Before | After |
| --- | ---: | ---: |
| Direct runtime dependencies | 50 | 20 |
| Lockfile entries including root and optional platforms | 365 | 280 |
| Installed `node_modules` (KiB) | 618,284 | 536,288 |
| Generated static CSS (bytes) | 148,507 | 82,892 |
| Generated static JS (bytes) | 1,151,312 | 1,151,312 |

The cleanup removed 47 unused UI and hook files. CSS fell 44.18% raw and 37.15% gzipped. Installed size fell about 80 MiB. Fourteen Chromium frames across both 1440 and 390 px viewports matched pixel for pixel. Retained dependency versions and integrity metadata matched.

### Issue #6 documentation QA

The documentation review reuses the implementation base's typecheck, build, Chromium and Docker evidence. The initial README draft passed 25 of 26 unit tests because the old gallery assertion expected all 40 images in the root README. With maintainer approval, the revised assertion checks five distinct, described README captures and the complete 40-image gallery. The approved revision passed **26/26 unit tests** and lint.

The documentation check covered 13 tracked Markdown files, 213 relative references and 18 Markdown anchors. All 48 original gallery and branding PNGs remain available, and the new TypeScript badge renders with the existing badge assets. All five showcase images link to their 1440 × 900 originals.

The revised README was rendered locally with GitHub-compatible styling at 1440 px in light and dark themes and at 390 px in light theme. The two image pairs and the centered workflow capture fit within the article. An additional 320 px check found no page or table overflow. The images are thumbnails on narrow screens, with links to the originals for detail. Compose configuration was checked with an unset origin and a reserved HTTPS example during the documentation pass. Review captures are stored privately.

### Discovery candidate · 2026-12-28 UTC

A fresh source copy with the discovery changes following 2e26b0f passed a clean install with scripts disabled, typecheck, lint, **22 Node tests**, the production build and **13 Chromium cases**. All six commands exited 0. No tests skipped. See the [sanitized log](evidence/checks-discovery.txt) for commands, results and warnings. The guide case checks crawler responses, social metadata, structured answers and the visible FAQ. The reserved HTTPS origin test ran separately on loopback and counts as a repeat of that case.

- The clean capture pass regenerated all 40 gallery views and both SVGs outside the working tree. Both SVGs and 28 PNGs matched byte for byte. Eleven other frames differed in at most 0.057% of pixels. The empty workflow grid shifted after a zoom operation (4.89% of pixels differed). Visual comparison confirmed the same empty canvas, controls and trigger guidance. Original captures retained.
- The existing 28 workspace accessibility states ran across four widths. Additional guide checks at 390 and 1280 px found no violations under the selected axe rules. All eight branding files matched the server responses. See [interface review](UI.md).
- The README layout and manifest icon size were corrected during verification. A repeat of the 22 Node cases passed and the declared 1024 × 1024 size matched the PNG header. These static files do not change the compiled editor.

### Container verification

The first image build failed because the base image lacked the local network CA. Node trust alone fixed npm but the font downloader needed the system PEM bundle too. The [optional BuildKit mount](../DEPLOYMENT.md) serves both with TLS validation enabled. The first start failed with EACCES on the private-mode screenshot directory. Copying public assets with the runtime user's ownership fixed startup. The original wget check followed the environment proxy for loopback. The updated check uses a direct connection to 127.0.0.1.

The final image ran as UID 1001 without a network connection or published ports. The build mount was absent. Nine paths returned the expected content and status. Docker reported healthy and the disposable container was stopped. Compose configuration parsed successfully. No Compose stack, Traefik routing, other architecture or public service was tested.

### Earlier v2.0.0 gallery pass

The package, lockfile root, browser title and container metadata now use version 2.0.0. No dependency version or serialized survey version changed. At that checkpoint, the feature tour and image index both pointed to the same set of 40 production captures in [public/screenshots](../public/screenshots/).

[Command log](evidence/checks-v2.0.0.txt) from the local candidate with Node 24 and system Chromium. Type checking, lint, 20 Node tests, production build and 12 Playwright cases all exited 0. Capture mode used `CHROMIUM_PATH=/usr/bin/chromium WATCHDOCS_CAPTURE=1 npm run e2e`. The four browser widths cover 28 automated accessibility states. Module detection and terminal color warnings were non-fatal.

- The new gallery test checks versioned filenames, nonempty image descriptions and one reference per file in each document. A separate local check decoded all 40 PNGs and compared the standalone server's responses to the original bytes. The rendered Markdown was checked with Marked and Chromium at 1280 and 390 pixels.
- Added coverage for equipment search, finding the field note and region through Objects, cancelling a pending cable, numbering a checklist, inspecting workflow configuration and cancelling a pending workflow connection. An initial test placed the cursor in one list item and expected three to change. The corrected test selects the three lines before applying Numbered list and checking the HTML download.
- The previous performance, advisory and reviewer results below are historical. The v2.0.0 documentation pass did not repeat those assessments. No container build, public release or deployment was performed.

## Gate 0 · Clean baseline

GitHub opensource-build/watchdocs, main at b4d255901e6ebff2a7326a06ca1008738379971f, no local changes, no AGENTS.md. One App Router page at /, four client tools. No routes for database access or authentication. DEPLOYMENT.md describes proposed integration. The lock is npm v3 despite README's pnpm instructions. The baseline package was 1.0.0.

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

## Earlier candidate results

Clean checkout with the same application source as c0cd6a8 on the candidate branch. Same Cloud machine and runtime versions as the baseline. Installed Next 16.5.3, Playwright 1.66.1, axe-core 4.14.1. Chromium was selected with CHROMIUM_PATH=/usr/bin/chromium. The original capture pass produced 31 screenshots and the two SVG exports. See the [current image index](screenshots/README.md) for the v2.0.0 set. The clean pass used WATCHDOCS_TEST_PORT=3361 on an unused loopback port. The test command starts the standalone production server. See [sanitized command output](evidence/checks.txt).

| Command | Exit | Observed result |
| --- | --- | --- |
| npm ci --ignore-scripts --no-audit --no-fund | 0 | 303 installed, 16 s |
| npm run typecheck | 0 | Strict tsc --noEmit |
| npm run lint | 0 | ESLint recommended JS and TypeScript, no warnings |
| npm test | 0 | 19 passed, zero skipped, failed or cancelled |
| npm run build | 0 | Type checking enabled, static / and framework not-found output |
| npm run e2e | 0 | 11 scenarios passed, one worker, 54.5 s |
| npm audit --json and npm audit --omit=dev --json | 0 each | [Advisory review](SECURITY.md) |

Node warned about reparsing native TypeScript imports as ES modules. The Playwright worker and web server reported the inherited NO_COLOR/FORCE_COLOR conflict. Neither changed checks. The production tests fail on page exceptions, browser console errors or warnings, and attempted non-loopback network requests. No such events were observed in passing scenarios.

### Workflow acceptance

| Surface | Evidence and result |
| --- | --- |
| Model and component integration | Unit cases cover v1 defaults, empty and v2 files, 12 invalid boundaries, deletion, projection, line geometry, fit and simulation. Mounted components are exercised inside production Playwright tests, including inspector focus, labels, React state across navigation, and toolbar updates. |
| Save and Open | Actual file chooser and download. Moved camera, entered more than one character, preserved focus, edited device notes, zoom and opacity. Imported downloaded UTF-8 bytes into another isolated context with no copied storage. Deep equality after resave, original image string, 900 × 600 decode and RGBA 50/77/97/255 at pixel 22,22. Reload after editing reverted to demo as documented. |
| Invalid and legacy files | Unsupported version, missing collections, dangling IDs, duplicate IDs, unknown equipment, incorrect plan type or dimensions, over-limit bytes and malformed JSON. Checked current state after rejection and cancellation. Migrated v1 from the original exporter shape. Reopened an empty file and reattached PNG. |
| Diagram editing | Added equipment without overlap, connected fiber, changed to curved, animated flow, placed region and multiline note, hid and recovered device, verified cascading removal. Additional checks cover lock, snap and grid toggles, pan movement, zoom and the Objects index. |
| Projection and export | Verified switch center at 402.36, 201.24 and retained 2D state after angled zoom and attempted deletion. Parsed actual [flat](evidence/survey.svg) and [angled](evidence/angled.svg) downloads, checked image bytes, text, cable path, transform and five devices, decoded and counted nontransparent pixels. Ampersand encoding verified separately. |
| Preview and Notes | GFM table, Thai, source edits, font size, mode retention, excluded markup, filtered HTML, Markdown source, formatted bold note and HTML download. Checked clipboard fallback for source and text, and an intentionally cleared draft after tool changes. Native OS share sheet not exercised. |
| Simulation | Seeded six-step order, variables, label edit, snapshot contents, excluded placeholder, duplicate, link creation and deletion during linking. Checked empty graph, new trigger, pan lock and Fit. Unit cases cover cycles, disconnected nodes and missing endpoints. |
| Access and layout | Four viewport scenarios, 1440×900, 1280×760, 390×844 and 320×844. 28 axe state checks, zero violations in the selected tags. Manual review and remaining limitations in [UI review](UI.md). |

### Failed runs and corrective actions

Initial tests caught a missing quadratic coordinate separator and viewport drift on import errors. Early browser runs also selected a framework alert, a hidden document pane, two Delete controls or a toolbar button sharing a field name. Locators now target the relevant visible roles. Replacing the entire rich-text sample inherited heading formatting, so the explicit Clear note action starts with an unformatted document. A first clean run stopped at lint for missing browser globals in the timing script. Qualified these globals. At 320 px the Notes scroll region needed keyboard focus. The first capture run then exposed late focus restoration after closing a panel at both phone widths. Fixed that race in the layout commit. The final clean suite above includes the corrections. No skipped failures or snapshot auto-approval.

### Local performance observations

Five alternating pairs in fresh Chromium contexts at 1440×900, no throttling. [Raw measurements](evidence/performance.json) and [driver](../scripts/compare.mjs). Initial load measures navigation loadEventEnd and resource transfer sizes after fonts and 400 ms. Both diagrams use the East Annex plan, five devices and four links. The baseline cannot import the fixture, so it uses its original equipment positions with the same PNG uploaded. The candidate includes the additional region and note. The baseline starts on Automation and the candidate on Survey. These are workflow comparisons, not an identical render benchmark.

| Median | Baseline | Candidate |
| --- | ---: | ---: |
| Initial load | 408 ms | 369 ms |
| Resource transfer excluding main document | 1,503,198 B | 1,378,631 B |
| Switch drag, 12 pointer steps | 583 ms | 250 ms |
| Zoom in | 93 ms | 59 ms |

The driver waits two animation frames after input and includes Playwright overhead. An initial driver called a Python API from JS, selected a hidden baseline button and later missed the switch by using the label edge. Discarded those runs. The final driver targets the visible control, centers the pointer and asserts movement and increased size. All candidate drags moved 68 px, baseline 57 px with snap and transition. The new page defers secondary tools and removes transitions on dragged equipment. No clear regression here. Small samples, differing layouts and shared Cloud scheduling preclude a general speed claim.

To reproduce, serve the baseline standalone output with public and .next/static copied into it at 127.0.0.1 port 3356 and the candidate with PORT=3362 npm start. Run CHROMIUM_PATH=/usr/bin/chromium node scripts/compare.mjs in the candidate directory. Only use loopback for these tests.
