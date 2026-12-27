# WatchDocs

Draw a camera installation over a floor plan, label the switch ports and send the next technician an editable survey or a vector drawing. WatchDocs also includes a document preview, field notebook and workflow simulator. It runs in the browser with a local Next.js server.

![East Annex floor plan with two cameras, switch, recorder, access point and cable labels](docs/screenshots/editor.png)

*The synthetic East Annex survey opens on first load. Select an object to inspect it or start a blank plan with New survey.*

## Try it locally

Use Node.js 24 and npm 11. The build downloads fonts from Google Fonts. No database, service account or environment file is required.

```sh
git clone https://github.com/opensource-build/watchdocs.git
cd watchdocs
npm ci --ignore-scripts
npm run dev
```

Open [localhost:3000](http://localhost:3000). For this unpublished candidate, extract the supplied source archive and run the npm commands there. The public default branch may differ.

1. In **Survey**, select CAM-01 and edit its label or device notes. Drag the camera and check that the cable follows.
2. Choose **2.5D** to inspect the layout. Use **SVG** for a drawing of the current view. Switch back to **2D** to edit.
3. Choose **Save** for portable JSON. In a fresh tab choose **Open**, pick the file and confirm replacement. Use **Fit** if the viewport size changed.
4. In **Preview**, edit the port table. In **Notes**, record the field check. In **Automation**, choose **Simulate** for the graph order.

**Keep your downloads.** Work survives navigation between tools in the same tab. Reloading or closing the tab discards session drafts. Each tool has its own download. A diagram file contains the floor plan and equipment properties, so treat it like a site document.

![Angled drawing of the same East Annex survey](docs/screenshots/angled.png)

*The review view projects the same cable routes, plan and equipment bases. Labels stay upright.*

## Tools and formats

| Tool | What it does | File boundary |
| --- | --- | --- |
| Survey | Place equipment, annotate zones, route cables and inspect a floor plan | PNG, JPEG or WebP plan. Open WatchDocs 1.0 or 2.0 JSON. Save 2.0 JSON or export a static SVG |
| Preview | Edit Markdown with GFM tables or a filtered HTML fragment beside the result | Markdown source or filtered HTML download. Share uses the source |
| Notes | Format text, lists and alignment for a field log | HTML download or share as text |
| Automation | Configure nodes and variables and simulate traversal of all branches | JSON snapshot for inspection only. No script execution, requests, message delivery or import |

[Full screenshot gallery](docs/screenshots/README.md) · [Field guide](docs/GUIDE.md) · [Example project](public/east-annex.json)

## Develop and verify

```sh
npm run typecheck
npm run lint
npm test
npm run build
npx playwright install chromium
npm run e2e
npm start
```

Playwright starts the production server on loopback port 3360. To use an existing Chromium binary on Linux, run `CHROMIUM_PATH=/usr/bin/chromium npm run e2e`. The normal production command serves the standalone build on loopback port 3000. See [local hosting](DEPLOYMENT.md) and the [developer handoff](docs/HANDOFF.md).

The single App Router page keeps each visited tool's React state in the tab. React controls edit a world-coordinate model, SVG renders the drawing, and a strict schema validates portable files. See [architecture and formats](docs/ARCHITECTURE.md).

## Development status

The v0.0.2 development objective retains package version 1.0.0. This is an unpublished candidate. Read the [gate decision](RELEASE-READINESS.md), [QA evidence](docs/QA.md), [UI review](docs/UI.md), [defensive review](docs/SECURITY.md) and [change notes](CHANGELOG.md).

The angled view is schematic. Dimensions are in drawing units. There is no calibrated distance, optical coverage model, automatic cable avoidance, autosave, authentication, database or multi-user synchronization. Use modern browsers with Thai font support for bilingual labels.

## License

[MIT](LICENSE) © 2026 opensource-build. Built with Next.js, React, Tailwind CSS, shadcn/ui, Radix and Lucide. Preview uses Marked and DOMPurify. Equipment and brand drawings are from the WatchDocs repository. Product names and marks belong to their respective owners.
