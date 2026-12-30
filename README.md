<p align="center">
  <img src="public/branding/cover-v2.0.0.png" alt="WatchDocs cover showing cameras, a recorder and an access point wired to a network switch on an angled floor plan">
</p>

<h1 align="center">WatchDocs v2.0.0</h1>
<p align="center"><strong>Map the site. Trace every cable. Hand over an editable plan.</strong></p>

<p align="center">
  <a href="CHANGELOG.md"><img src="public/branding/badge-version-v2.0.0.png" height="18" alt="Version 2.0.0"></a>
  <a href="RELEASE-READINESS.md"><img src="public/branding/badge-status-v2.0.0.png" height="18" alt="Release status: candidate"></a>
  <a href="LICENSE"><img src="public/branding/badge-license-v2.0.0.png" height="18" alt="MIT license"></a>
  <br>
  <a href="package.json"><img src="public/branding/badge-typescript-v2.0.0.svg" height="18" alt="TypeScript 5.7"></a>
  <a href="package.json"><img src="public/branding/badge-next-v2.0.0.png" height="18" alt="Next.js 16"></a>
  <a href="#quick-start"><img src="public/branding/badge-node-v2.0.0.png" height="18" alt="Node.js 24"></a>
  <a href="#self-hosting"><img src="public/branding/badge-docker-v2.0.0.png" height="18" alt="Docker Compose"></a>
</p>

<p align="center">
  <strong><a href="#feature-showcase">Showcase</a> · <a href="#quick-start">Start</a> · <a href="#self-hosting">Deploy</a> · <a href="#technology">Code</a> · <a href="#documentation">Docs</a></strong>
</p>

---

## 🧭 About

WatchDocs is an open-source browser workspace for **network diagrams and CCTV site surveys**. It gives installers and network engineers an editable handoff that keeps the floor plan, equipment and cable labels together.

Use it to map a lobby camera to a switch port, review cable routes with a teammate or prepare a commissioning checklist. Run WatchDocs on your own machine or server. Drafts live in the browser and you can carry the work between machines in files.

## ⚡ Core capabilities

| Workspace | Task and handoff |
| --- | --- |
| **Survey** | Map equipment and cable routes. Save Survey JSON or export SVG. |
| **2.5D review** | Inspect the same plan from an angle. Export SVG. |
| **Preview** | Check a schedule. Export Markdown or filtered HTML. |
| **Fast Notes** | Format a field log. Save HTML or share plain text. |
| **Automation** | Check workflow order. Save a JSON snapshot. |

---

<a name="feature-showcase"></a>

## 🗺️ Survey and infrastructure

Place devices on a floor plan, label the switch ports and attach notes where the work will happen. The angled view uses the same survey geometry and has its own pan and zoom controls. Select **2D** to edit placement.

<table>
  <tr>
    <th scope="col" width="50%">2D Survey Editor</th>
    <th scope="col" width="50%">2.5D Infrastructure</th>
  </tr>
  <tr>
    <td valign="top">
      <a href="public/screenshots/editor-v2.0.0.png"><img src="public/screenshots/editor-v2.0.0.png" width="448" alt="East Annex Survey Editor showing the equipment palette and labeled cable runs on a 2D floor plan"></a>
      <br><sub>Place devices and label cable routes.</sub>
    </td>
    <td valign="top">
      <a href="public/screenshots/angled-v2.0.0.png"><img src="public/screenshots/angled-v2.0.0.png" width="448" alt="Angled floor plan showing two cameras, a switch, a recorder and an access point joined by labeled cables"></a>
      <br><sub>Review the same installation in 2.5D.</sub>
    </td>
  </tr>
</table>

> **Field check** · The 2.5D projection is schematic. Confirm distances and camera coverage on site. Open any capture at its original size by clicking it.

<a name="quick-start"></a>

## 🚀 Quick start

Use **Git, Node.js 24 with npm, and a modern browser**. The install uses the npm registry and the build fetches font assets from Google Fonts. Work from a checkout that includes the **v2.0.0 candidate** changes.

```sh
git clone https://github.com/opensource-build/watchdocs.git
cd watchdocs
npm ci --ignore-scripts
npm run dev -- --hostname 127.0.0.1
```

Open [localhost:3000](http://localhost:3000) and try the **East Annex** sample.

1. Select **CAM-01** and trace **C-01** to **SW-01 / P08**.
2. Choose **2.5D** to check the route from another angle.
3. Return to **2D**, choose **Save**, and use **Open** in another tab to verify the JSON.

For a standalone production run, stop the dev server and use `npm run build` followed by `npm start`. [Field guide](docs/GUIDE.md) · [Sample project](public/east-annex.json)

---

## 📝 Documentation workspace

Use **Preview** for port schedules and handover sheets. Markdown and HTML each keep their own source draft. Use **Fast Notes** to record inspection findings with emphasis, alignment and checklists.

<table>
  <tr>
    <th scope="col" width="50%">Markdown and HTML Preview</th>
    <th scope="col" width="50%">Fast Notes</th>
  </tr>
  <tr>
    <td valign="top">
      <a href="public/screenshots/markdown-v2.0.0.png"><img src="public/screenshots/markdown-v2.0.0.png" width="448" alt="Markdown source beside a rendered handover sheet with a port table and commissioning checklist"></a>
      <br><sub>Edit a schedule and check its rendered layout.</sub>
    </td>
    <td valign="top">
      <a href="public/screenshots/notes-v2.0.0.png"><img src="public/screenshots/notes-v2.0.0.png" width="448" alt="East Annex field log with formatted camera notes and a commissioning checklist"></a>
      <br><sub>Capture a field log and save it as HTML.</sub>
    </td>
  </tr>
</table>

Preview exports Markdown source or filtered HTML. Notes exports HTML and can share plain text through supported browsers.

## 🔀 Workflow simulation

Connect triggers, processing steps and outputs, then select **Simulate** to check their dependency order. The result includes branches and stays visible when you switch tools. Graph edits clear the result. **Save** downloads nodes, edges and variables as a JSON snapshot.

<p align="center">
  <a href="public/screenshots/simulation-v2.0.0.png"><img src="public/screenshots/simulation-v2.0.0.png" width="680" alt="Six connected workflow nodes showing a simulated dependency order from Incoming Event to Notify Ops"></a>
  <br><sub>Both branches of the sample graph reach Notify Ops.</sub>
</p>

> **Simulation scope** · WatchDocs reports graph order. It sends no requests or messages and executes no scripts or conditions.

---

<a name="self-hosting"></a>

## 🐳 Docker and self-hosting

**Docker with BuildKit** builds the standalone app. This example publishes only to host loopback.

```sh
docker build -t watchdocs:2.0.0 .
docker run --rm --name watchdocs-local \
  -p 127.0.0.1:3355:3355 watchdocs:2.0.0
```

Open [127.0.0.1:3355](http://127.0.0.1:3355). The container runs as a non-root user and listens on port **3355**. Standalone Node.js uses **127.0.0.1:3000** by default. Set `PORT` and `WATCHDOCS_HOST` to change its binding.

### Compose

The template joins the external Docker network `watchdocs-net`. Create it once if it is missing, then build and start the stack. Use `down` when you want to stop it.

```sh
docker network create watchdocs-net
docker compose up -d --build
docker compose down
```

> **Port exposure** · The supplied Compose mapping `3355:3355` publishes on host interfaces. Bind `127.0.0.1:3355:3355` for host-only access, or remove the host mapping and restrict access through an HTTPS proxy on the Docker network. Review the template's example Traefik labels before deploying.

Leave `WATCHDOCS_SITE_URL` unset for private indexing defaults. An approved public deployment can pass its HTTPS origin to the build.

```sh
docker build --build-arg WATCHDOCS_SITE_URL=https://watchdocs.example.com \
  -t watchdocs:2.0.0 .
```

Compose reads the same variable at build time. Rebuild after changing or removing it. Private builds emit `noindex, nofollow` and return 404 for `/sitemap.xml`. The app has no sign-in layer. Enforce access through your network, firewall or reverse proxy. [Deployment instructions](DEPLOYMENT.md) · [Crawler settings](docs/DISCOVERY.md)

## 💾 Data storage and extension

- **Drafts** stay in the current tab while you switch tools. Reloading or closing the tab discards them. Verify each download before leaving, since starting a download cannot confirm that a file was kept.
- **Survey JSON** embeds the plan, equipment, cables and annotations. WatchDocs reopens format 2.0 and migrates supported legacy 1.0 files. Store project files like your other site records.
- **Review outputs** include SVG, Markdown, HTML and workflow snapshots. Survey JSON is the editable interchange format.
- **External storage** is an extension point. An adapter can reuse validation and serialization from `lib/project.ts`. A database-backed deployment would require a new storage adapter, API and access policy.

---

<a name="technology"></a>

## 🧰 Technology and data flow

| Layer | Implementation |
| --- | --- |
| Application | TypeScript, Next.js 16 and React 19 |
| Interface | Tailwind CSS 4, Radix UI and a shared SVG renderer |
| File boundary | Zod validation and browser file operations |
| Document rendering | Marked and DOMPurify |
| Verification | Node tests, Playwright and axe-core |

The Survey renderer resolves cable endpoints by device ID. One connection in the [East Annex sample](public/east-annex.json) connects `cam1` to `sw` and carries the installer-facing port label.

```json
{ "fromId": "cam1", "toId": "sw", "label": "C-01 → SW-01 / P08" }
```

[`app/page.tsx`](app/page.tsx) owns workspace navigation and dirty state. [`lib/project.ts`](lib/project.ts) validates imports before replacement. [`drawing.tsx`](components/watchdocs/diagram/drawing.tsx) renders both viewing angles and the SVG snapshot.

## 📂 Project directory

```text
app/                     Workspace, field guide and discovery routes
components/
  watchdocs/             Survey, Preview, Notes and Automation
    diagram/            Catalog, inspector and SVG renderer
  ui/                    Shared controls
lib/                     Validation, geometry, formatting and simulation
public/                  Sample project, branding and screenshots
scripts/                 Standalone startup and comparison tooling
tests/                   Unit, browser and Docker checks
docs/                    Field guide, references and QA evidence
Dockerfile               Standalone production image
docker-compose.yml       Self-hosting template
```

---

## 🧪 Testing, security and release readiness

| Verification | Result |
| --- | --- |
| Unit suite on this draft | 26 passed, including gallery coverage |
| Chromium production E2E at `af96660` | 57 passed |
| Rootless Docker and Compose at `af96660` | 9 passed |
| Static checks and production build at `af96660` | Typecheck, lint and build passed |

- **#2–#3** Track unsaved work per tool and preserve simulation results until graph data changes.
- **#4** Remove 47 unused UI and hook files. Direct runtime dependencies fell **50 → 20**, installation footprint fell **about 80 MiB**, and generated CSS fell **44.18%**. Measured static JS size held steady.
- **#5** Pass an optional HTTPS origin into Docker builds for canonical metadata and crawler routes.

The audits at `af96660` reported zero npm advisories at the time. Browser QA covers Linux Chromium, including accessibility checks at four viewport widths. Docker QA covers isolated rootless Linux amd64 runs. Physical devices, other browser engines, screen readers and maximum-size projects remain outside those runs. **v2.0.0 is an unpublished candidate.**

<a name="documentation"></a>

## 📚 Documentation and gallery

| Resource | Contents |
| --- | --- |
| [Field guide](docs/GUIDE.md) · [Screenshot gallery](docs/screenshots/README.md) | Walkthrough and all 40 original captures |
| [Deployment](DEPLOYMENT.md) · [Discovery](docs/DISCOVERY.md) | Runtime settings, indexing and reverse proxies |
| [Architecture](docs/ARCHITECTURE.md) · [Maintainer handoff](docs/HANDOFF.md) | File formats, code map and checks |
| [QA](docs/QA.md) · [Security](docs/SECURITY.md) | Verification evidence and review scope |
| [Changelog](CHANGELOG.md) · [Release readiness](RELEASE-READINESS.md) | Candidate notes and acceptance record |

---

## 🤝 Contributing, license and credits

Try the sample, propose a focused improvement or [report an issue](https://github.com/opensource-build/watchdocs/issues). Include steps, browser details and a synthetic project if useful. If WatchDocs fits your workflow, consider starring it.

[MIT License](LICENSE) © 2026 [opensource-build](https://github.com/opensource-build). Maintained by opensource-build with OpenAI Codex assistance for implementation, documentation and QA.
