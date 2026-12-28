![WatchDocs v2.0.0 · An angled floor plan connects two cameras, a recorder and an access point to a network switch](public/branding/cover-v2.0.0.png)

# WatchDocs v2.0.0

**Map the site. Trace every cable. Hand over an editable plan.**

[![Version 2.0.0](public/branding/badge-version-v2.0.0.png)](CHANGELOG.md)
[![Status · Candidate](public/branding/badge-status-v2.0.0.png)](RELEASE-READINESS.md)
[![MIT license](public/branding/badge-license-v2.0.0.png)](LICENSE)
[![Next.js 16](public/branding/badge-next-v2.0.0.png)](package.json)
[![Node.js 24](public/branding/badge-node-v2.0.0.png)](#run-locally)
[![Docker Compose](public/branding/badge-docker-v2.0.0.png)](DEPLOYMENT.md)

WatchDocs is an open-source network diagram and CCTV site survey tool for installers and network engineers. Place cameras on a floor plan, label switch ports and save the entire survey as a portable JSON file. It runs in a browser with a local Next.js server.

[Quick start](#run-locally) · [Survey](#survey) · [Save and open](#save-and-open) · [Preview](#preview) · [Notes](#notes) · [Automation](#automation) · [Mobile](#mobile) · [FAQ](#frequently-asked-questions)

## What can I do with WatchDocs?

- **Survey** draws cable routes in 2D for review in 2.5D. Save editable JSON with the plan embedded or export an SVG drawing.
- **Preview** shows a Markdown port table or a filtered HTML schedule. Export Markdown source or filtered HTML.
- **Notes** formats field logs and checklists. Save HTML or share plain text.
- **Automation** simulates workflow order locally and saves a JSON snapshot. It sends no messages or requests.

**Topics** · [Network diagrams](https://github.com/topics/network-diagram) · [CCTV](https://github.com/topics/cctv) · [Site surveys](https://github.com/topics/site-survey) · [Floor plans](https://github.com/topics/floor-plan) · [Network topology](https://github.com/topics/network-topology) · [Markdown preview](https://github.com/topics/markdown-preview) · [Self-hosting](https://github.com/topics/self-hosted)

## East Annex walkthrough

![Angled East Annex plan with two cameras, switch SW-01, recorder, access point and labeled cables](public/screenshots/angled-v2.0.0.png)

**Survey · 2.5D review.** Trace C-01 from the entrance camera to **SW-01** in the communications room. The angled view uses the same equipment locations and cable paths as the editable plan. Pan or zoom to inspect a run. Return to **2D** to move equipment.

[Open the sample JSON](public/east-annex.json) · [View the exported SVG](docs/evidence/angled.svg) · [Follow the field guide](docs/GUIDE.md)

## Survey

The app opens on **East Annex · Level 01**, a fictional installation with five devices and four cables. These screenshots show the running application in Chromium. Open any screenshot at full size to read the labels.

### Light and dark modes

| Light mode | Dark mode |
| --- | --- |
| ![Light survey editor with equipment on the left and the East Annex plan on the right](public/screenshots/editor-v2.0.0.png) | ![Dark navigation and tools around the same light floor plan](public/screenshots/dark-v2.0.0.png) |
| The default workspace puts the equipment library beside the drawing. The top row holds project actions and the strip below selects drawing tools. | Use the theme button in the upper right. The controls switch to a dark background while the plan stays light to preserve line and label contrast. |

### Set up a floor plan

| New survey | Plan and opacity |
| --- | --- |
| ![Blank survey with a dotted grid and the SVG action disabled](public/screenshots/empty-v2.0.0.png) | ![Plan panel showing the loaded floor plan and opacity slider](public/screenshots/floor-plan-v2.0.0.png) |
| Save a copy of your work first. Confirm **New survey** to clear the sample. Start with a plan or place equipment directly on the grid. | Choose a PNG, JPEG or WebP image. Lower the opacity to bring the cable runs forward. Replacing the image keeps equipment coordinates, so use the same scale and origin. |

Plans can be up to **5 MiB**, **8,192 pixels per side** and **16 megapixels**. One image pixel maps to one drawing unit. Distances are uncalibrated.

### Place and identify equipment

| Equipment search | Objects |
| --- | --- |
| ![Equipment panel filtered by security with cameras and a recorder](public/screenshots/equipment-search-v2.0.0.png) | ![Object index listing devices, cables, a field note and a region](public/screenshots/objects-v2.0.0.png) |
| Type `security` to find cameras, recorders and access controls. Select an item to add it, then drag it into place on the drawing. | Select a named item even when several overlap. To restore hidden equipment, open its row and check **Visible** in the inspector. |

![Selected CAM-01 with bilingual label, network address, model and mounting notes in the inspector](public/screenshots/inspector-v2.0.0.png)

**Device inspector.** Select **CAM-01 กล้องหน้าประตู**. Edit its label, model, network fields or mounting instructions. Drag the camera to see the cable follow, or enter exact coordinates and press Enter. **Lock dragging** keeps the camera in place.

### Connect and label cables

| Connect | Cable inspector |
| --- | --- |
| ![Connect toolbar with fiber selected and a prompt to choose the destination](public/screenshots/connect-v2.0.0.png) | ![Inspector for C-01 showing curved routing and the Animate flow option](public/screenshots/cables-v2.0.0.png) |
| Add another device, choose **Connect**, then select **Fiber Optic** and the source switch. At **Choose destination**, select a different device to finish the run. Press Esc to cancel. | Label the run `C-01 → SW-01 / P08` so an installer can find its port. Switch between straight, orthogonal and curved routing. Adjust line style, label position and animated flow. |

### Mark up the drawing

| Region | Plan note |
| --- | --- |
| ![Region inspector for the dashed controlled access area around the switch](public/screenshots/region-v2.0.0.png) | ![Note inspector and a yellow field note in reception about PoE load and the service loop](public/screenshots/plan-note-v2.0.0.png) |
| Choose **Region** and click to place the upper-left corner. Name the area, adjust its width and height and choose a solid or dashed boundary. | Use **Note** to attach instructions to a location. Here the reception note calls for a 2 m service loop. Text wraps in the drawing and SVG. If you see an ellipsis or the box is too small for a line, enlarge it or reduce the font size. Survey JSON keeps the full text, colors and size. |

With the canvas focused, press **V** to select, **H** to pan, **C** to connect, **T** to place a note and **R** to mark a region. Use **+** and **−** to zoom and **0** to fit. **Grid** shows alignment guides, **Snap** aligns objects and **Lock pan** holds the view steady.

## Save and open

| Save an editable survey | Reopen the survey |
| --- | --- |
| ![JSON download notification above the edited plan](public/screenshots/save-v2.0.0.png) | ![Project opened notification with the edited camera and restored zoom](public/screenshots/open-v2.0.0.png) |
| In 2D, choose **Save** to download the JSON file. It embeds the plan, equipment properties, cable routes, annotations and viewport. Check the download before closing the tab. | Choose **Open** in a fresh tab, pick the file and confirm replacement. The edited camera label and zoom return. Use **Fit** on a different display. |

| Recover from a bad file | Export a drawing |
| --- | --- |
| ![Invalid JSON alert above the intact East Annex survey](public/screenshots/import-error-v2.0.0.png) | ![SVG download notification over the 2.5D drawing](public/screenshots/export-v2.0.0.png) |
| Malformed or unsupported files leave the current survey in place. Check the file and try again. The project size limit is 10 MiB. | Choose **SVG** in either view to share a static drawing with the plan and labels. The export omits controls, grid and animation. Keep the JSON for editing. |

WatchDocs **v2.0.0** writes survey format `2.0`. Older `1.0` surveys open with defaults. Reattach the original floor plan if it was missing from the old file. Compare the exported [2D drawing](docs/evidence/survey.svg) and [2.5D drawing](docs/evidence/angled.svg).

## Preview

**Markdown** and **HTML** keep separate drafts. Edit the source on the left and check the rendered result on the right. The font controls change the reading size. **Share source** sends the original text via the browser share sheet or clipboard.

![Markdown source and rendered handover sheet with Thai camera labels, a port table and commissioning steps](public/screenshots/markdown-v2.0.0.png)

**Markdown · handover sheet.** The GitHub Flavored Markdown table pairs **CAM-01** with **P08** and **CAM-02** with **P09**. Edit a row and check the result immediately. **Export** downloads the Markdown source.

![HTML fragment beside a rendered Camera schedule with device headings and port assignments](public/screenshots/html-v2.0.0.png)

**HTML · camera schedule.** Switch to **HTML** to check a fragment with headings, paragraphs and emphasis. The preview filters styles, forms, embedded content and remote media. **Export filtered HTML** saves the filtered result. Review raw source before sharing it.

## Notes

![East Annex survey log showing bilingual camera instructions and a handover checklist](public/screenshots/notes-v2.0.0.png)

**Field notebook.** Record the mounting location and the port to verify. Use the toolbar for font, size, emphasis, alignment and lists. Pasting strips the source formatting. The notebook has its own draft, separate from the short notes on a plan.

![Numbered handover checklist with HTML download confirmation](public/screenshots/notes-export-v2.0.0.png)

**Save or share a note.** Select all three handover checks and choose **Numbered list**. **Save to Device** downloads a formatted HTML file. **Share Note** sends plain text for a message.

## Automation

![Node palette and six connected workflow nodes with Incoming Event selected in the Config panel](public/screenshots/workflow-config-v2.0.0.png)

**Workflow editor.** Select **Incoming Event** to inspect its label, path and method. Add a node from the palette or select **Locate node** to center an existing step. Use example values only.

| Connect nodes | Node variables |
| --- | --- |
| ![Workflow in connection mode with the Actions tab and Connect to control](public/screenshots/workflow-link-v2.0.0.png) | ![Variables tab with camera set to CAM-01 on the Camera event node](public/screenshots/variables-v2.0.0.png) |
| Choose an output connector, then an input on another node. Press Esc to cancel. The **Actions** tab also offers duplication and deletion. | Rename the trigger to **Camera event** and add `camera = CAM-01`. Variables belong to the selected node and travel with its snapshot. |

![Simulation results from Incoming Event through both branches to Notify Ops](public/screenshots/simulation-v2.0.0.png)

**Simulate the workflow.** In the original sample, the report lists all six steps in dependency order. Both branches reach **Notify Ops**. Simulation checks graph structure only. It sends no requests or messages and runs no scripts or conditions.

| Simulation feedback | Workflow snapshot |
| --- | --- |
| ![Empty automation canvas with an Add a trigger message](public/screenshots/workflow-empty-v2.0.0.png) | ![Snapshot download confirmation with trigger variables visible](public/screenshots/workflow-export-v2.0.0.png) |
| An empty graph prompts you to add a trigger. Try **Manual Trigger** to start a new chain. The simulator also reports cycles and disconnected steps. | Choose **Save** for a JSON record of the nodes, edges and variables. The placeholder secret is excluded. The snapshot is for inspection only and cannot be reopened in the editor. |

## Mobile

### Inspect a survey on a phone

| Fit the plan | Zoom in |
| --- | --- |
| ![390 pixel survey overview with the complete plan fitted to the screen](public/screenshots/survey-390-v2.0.0.png) | ![390 pixel close view of the drawing after five zoom steps](public/screenshots/zoom-390-v2.0.0.png) |
| Use **Fit** to see all five devices before choosing a room. | Enlarge the plan and pan to read port labels. |

| Edit equipment | Review in 2.5D |
| --- | --- |
| ![390 pixel camera inspector with a bilingual label](public/screenshots/inspector-390-v2.0.0.png) | ![390 pixel read-only oblique view](public/screenshots/angled-390-v2.0.0.png) |
| Select the camera and open **Edit** to change its fields. | Pan the projected floor plan and return to 2D to edit. |

### Read, record and simulate

| Markdown | HTML |
| --- | --- |
| ![Mobile Markdown editor stacked above its rendered document](public/screenshots/preview-390-v2.0.0.png) | ![Mobile HTML source and filtered camera schedule](public/screenshots/html-390-v2.0.0.png) |
| Check the port table below the source. | Compare the fragment with the filtered result. |

| Notes | Automation |
| --- | --- |
| ![Mobile field notebook with formatting tools and save controls](public/screenshots/notes-390-v2.0.0.png) | ![Mobile workflow canvas with the simulation report open](public/screenshots/automation-390-v2.0.0.png) |
| Scroll the checklist and save a copy from the bottom bar. | Read the traversal order. **Nodes** and **Inspect** open panels. |

<details>
<summary>More screen sizes · 1280 px laptop and 320 px phone</summary>

| Laptop · 2D | Laptop · 2.5D |
| --- | --- |
| ![Laptop view of the 2D survey at 1280 by 760](public/screenshots/survey-1280-v2.0.0.png) | ![Laptop angled review at 1280 by 760](public/screenshots/angled-1280-v2.0.0.png) |
| The library remains open beside the fitted plan. | Review uses the width of the workspace for the projected drawing. |

| Overview | Detail |
| --- | --- |
| ![320 pixel survey with compact controls](public/screenshots/survey-320-v2.0.0.png) | ![Magnified drawing on a 320 pixel viewport](public/screenshots/zoom-320-v2.0.0.png) |
| Fit the plan between the compact toolbars. | Zoom to inspect one cable run at a time. |

| Inspector | Review |
| --- | --- |
| ![Device fields in a 320 pixel inspector](public/screenshots/inspector-320-v2.0.0.png) | ![Projected survey fitted to a 320 pixel viewport](public/screenshots/angled-320-v2.0.0.png) |
| Scroll the panel to reach the lower fields. | Check the layout in the read-only view. |

</details>

[Full screenshot index](docs/screenshots/README.md) · [Interaction and layout review](docs/UI.md)

## Frequently asked questions

### How do I document a CCTV installation on a floor plan?

Choose **New survey**, upload the plan through **Plan** and add a camera and a switch from **Equipment**. Select **Connect**, click both devices in order and label the cable with the switch and port. Try it with the [East Annex project](public/east-annex.json) or follow the [field guide](docs/GUIDE.md).

### Which file should I send to the next installer?

Send the saved survey JSON for editing. It includes the original plan image and equipment details. For a drawing the recipient can view without WatchDocs, export SVG. Check the labels and site information before sharing either file.

### Does WatchDocs calculate camera coverage or cable length?

The drawing uses image pixels as units. The 2.5D projection helps review placement. Verify distances and optical coverage on site.

### Do I need a database or cloud account?

No. The workspace runs locally without an account or database. Switching tools keeps drafts in the current tab. Save each tool's work before closing or reloading.

### Can I run a workflow or reopen every export?

Automation simulates graph order without executing scripts, requests or conditions. Only the survey JSON has an import path. Workflow snapshots, exported notes and rendered drawings are for sharing and reference.

## Run locally

Use **Node.js 24** and **npm 11**. The build downloads fonts from Google Fonts. No database, account or environment file is required.

This is an **unpublished v2.0.0 candidate**. Extract the supplied source archive and run the following commands from the folder containing `package.json`. The [public repository](https://github.com/opensource-build/watchdocs) may still show an earlier version.

```sh
npm ci --ignore-scripts
npm run dev
```

Open the [workspace](http://localhost:3000) or the [local guide and FAQ](http://localhost:3000/guide). To try a handoff, move CAM-01, choose **Save**, then **Open** the downloaded JSON in a second tab. Check that C-01 still ends at switch port P08.

**Save before closing the tab.** Drafts stay in memory when you switch tools. Reloading or closing the page discards them. Only Survey can reopen its download. Project files contain the plan and device details in plain form. Store them like other site records.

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

Playwright starts the production build on loopback port 3360. With Chromium installed on Linux, skip the browser installation and run `CHROMIUM_PATH=/usr/bin/chromium npm run e2e`. The standalone app starts on loopback port 3000. See [local hosting](DEPLOYMENT.md) and [developer handoff](docs/HANDOFF.md).

### Architecture and limits

The Next.js workspace keeps each visited tool mounted. A separate, static guide explains the file formats and installation workflow. React edits survey objects in drawing coordinates. The 2D editor, angled review and SVG export share one renderer. Zod validates project files. Marked and DOMPurify handle document previews.

The angled view is schematic. There is no optical coverage calculation, automatic cable avoidance, undo history, autosave or multi-user sync. Mobile screenshots use Chromium viewports. Real devices and other browser engines still need verification.

[Architecture and formats](docs/ARCHITECTURE.md) · [Changes](CHANGELOG.md) · [Verification](docs/QA.md) · [Defensive review](docs/SECURITY.md) · [Release status](RELEASE-READINESS.md) · [Repository topics and search settings](docs/DISCOVERY.md)

## License

[MIT](LICENSE) © 2026 opensource-build. Built with Next.js, React, Tailwind CSS, shadcn/ui, Radix and Lucide. Equipment and brand drawings come from the WatchDocs repository. Product names and marks belong to their respective owners.
