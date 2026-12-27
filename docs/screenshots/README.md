# WatchDocs v2.0.0 screenshot index

See the [illustrated feature tour](../../README.md) for captions and instructions. These full-size Chromium captures use the synthetic East Annex project and disposable drafts.

| Workspace | Viewport | Capture |
| --- | --- | --- |
| Survey | 1440 × 900 | [Survey · 2.5D review](../../public/screenshots/angled-v2.0.0.png) |
| Survey | 1440 × 900 | [Light mode](../../public/screenshots/editor-v2.0.0.png) |
| Survey | 1440 × 900 | [Dark mode](../../public/screenshots/dark-v2.0.0.png) |
| Survey | 1440 × 900 | [New survey](../../public/screenshots/empty-v2.0.0.png) |
| Survey | 1440 × 900 | [Plan and opacity](../../public/screenshots/floor-plan-v2.0.0.png) |
| Survey | 1440 × 900 | [Equipment search](../../public/screenshots/equipment-search-v2.0.0.png) |
| Survey | 1440 × 900 | [Objects](../../public/screenshots/objects-v2.0.0.png) |
| Survey | 1440 × 900 | [Device inspector](../../public/screenshots/inspector-v2.0.0.png) |
| Survey | 1440 × 900 | [Connect](../../public/screenshots/connect-v2.0.0.png) |
| Survey | 1440 × 900 | [Cable inspector](../../public/screenshots/cables-v2.0.0.png) |
| Survey | 1440 × 900 | [Region](../../public/screenshots/region-v2.0.0.png) |
| Survey | 1440 × 900 | [Plan note](../../public/screenshots/plan-note-v2.0.0.png) |
| Survey | 1440 × 900 | [Save an editable survey](../../public/screenshots/save-v2.0.0.png) |
| Survey | 1440 × 900 | [Reopen the survey](../../public/screenshots/open-v2.0.0.png) |
| Survey | 1440 × 900 | [Recover from a bad file](../../public/screenshots/import-error-v2.0.0.png) |
| Survey | 1440 × 900 | [Export a drawing](../../public/screenshots/export-v2.0.0.png) |
| Preview | 1440 × 900 | [Markdown · handover sheet](../../public/screenshots/markdown-v2.0.0.png) |
| Preview | 1440 × 900 | [HTML · camera schedule](../../public/screenshots/html-v2.0.0.png) |
| Notes | 1440 × 900 | [Field notebook](../../public/screenshots/notes-v2.0.0.png) |
| Notes | 1440 × 900 | [Save or share a note](../../public/screenshots/notes-export-v2.0.0.png) |
| Automation | 1440 × 900 | [Workflow editor](../../public/screenshots/workflow-config-v2.0.0.png) |
| Automation | 1440 × 900 | [Connect nodes](../../public/screenshots/workflow-link-v2.0.0.png) |
| Automation | 1440 × 900 | [Node variables](../../public/screenshots/variables-v2.0.0.png) |
| Automation | 1440 × 900 | [Simulate the workflow](../../public/screenshots/simulation-v2.0.0.png) |
| Automation | 1440 × 900 | [Simulation feedback](../../public/screenshots/workflow-empty-v2.0.0.png) |
| Automation | 1440 × 900 | [Workflow snapshot](../../public/screenshots/workflow-export-v2.0.0.png) |
| Survey | 390 × 844 | [Fit the plan](../../public/screenshots/survey-390-v2.0.0.png) |
| Survey | 390 × 844 | [Zoom in](../../public/screenshots/zoom-390-v2.0.0.png) |
| Survey | 390 × 844 | [Edit equipment](../../public/screenshots/inspector-390-v2.0.0.png) |
| Survey | 390 × 844 | [Review in 2.5D](../../public/screenshots/angled-390-v2.0.0.png) |
| Preview | 390 × 844 | [Markdown](../../public/screenshots/preview-390-v2.0.0.png) |
| Preview | 390 × 844 | [HTML](../../public/screenshots/html-390-v2.0.0.png) |
| Notes | 390 × 844 | [Notes](../../public/screenshots/notes-390-v2.0.0.png) |
| Automation | 390 × 844 | [Automation](../../public/screenshots/automation-390-v2.0.0.png) |
| Survey | 1280 × 760 | [Laptop · 2D](../../public/screenshots/survey-1280-v2.0.0.png) |
| Survey | 1280 × 760 | [Laptop · 2.5D](../../public/screenshots/angled-1280-v2.0.0.png) |
| Survey | 320 × 844 | [Overview](../../public/screenshots/survey-320-v2.0.0.png) |
| Survey | 320 × 844 | [Detail](../../public/screenshots/zoom-320-v2.0.0.png) |
| Survey | 320 × 844 | [Inspector](../../public/screenshots/inspector-320-v2.0.0.png) |
| Survey | 320 × 844 | [Review](../../public/screenshots/angled-320-v2.0.0.png) |

To reproduce the screenshots, run `npm run build`, then `WATCHDOCS_CAPTURE=1 npm run e2e` with Chromium installed. See the [browser setup](../HANDOFF.md#reproduce). The test driver reads the package version for the filename suffix. Review captures before committing them.

[Sample survey](../../public/east-annex.json) · [2D SVG](../evidence/survey.svg) · [2.5D SVG](../evidence/angled.svg) · [Original baseline](../evidence/baseline/) · [QA](../QA.md)
