# Browser gallery

Captured from the production build in Chromium, using the East Annex fixture and disposable sessions. The desktop workspace is 1440 × 900. Follow the links for unscaled PNGs.

## Survey

![Plan and connected equipment](editor.png)

*The sample floor plan shows device locations, a controlled area, a multiline note and labeled cable runs.*

| Task | Browser evidence |
| --- | --- |
| Begin a drawing | [Blank survey](empty.png) · [Floor plan and opacity](floor-plan.png) |
| Inspect and edit | [Object index](objects.png) · [Device properties](inspector.png) · [Cable routing and motion](cables.png) |
| Transfer a survey | [Save JSON](save.png) · [Open saved file](open.png) · [Malformed import retained the survey](import-error.png) |
| Present and export | [Angled review](angled.png) · [SVG download](export.png) · [Dark controls](dark.png) |
| Inspect actual output | [2D SVG](../evidence/survey.svg) · [Angled SVG](../evidence/angled.svg) · [Portable sample](../../public/east-annex.json) |

![Projected floor plan with elevated equipment and readable cable labels](angled.png)

*The camera changes for review. Return to 2D to edit.*

## Other tools

| Tool | Desktop | 390 × 844 |
| --- | --- | --- |
| Preview | [Markdown table](markdown.png) · [HTML handover](html.png) | [Stacked Markdown](preview-390.png) · [Stacked HTML](html-390.png) |
| Notes | [Inspection checklist](notes.png) | [Mobile notes](notes-390.png) |
| Automation | [Simulated traversal](simulation.png) · [Variable editor](variables.png) | [Simulation order](automation-390.png) |

![Simulation order for a six-node local workflow](simulation.png)

*The simulator reports graph order and makes no external calls.*

## Smaller viewports

| Size | Plan | Review | Detail |
| --- | --- | --- | --- |
| 1280 × 760 | [Editor](survey-1280.png) | [Angled](angled-1280.png) | Laptop |
| 390 × 844 | [Overview](survey-390.png) | [Angled](angled-390.png) | [Zoomed](zoom-390.png) · [Inspector](inspector-390.png) |
| 320 × 844 | [Overview](survey-320.png) | [Angled](angled-320.png) | [Zoomed](zoom-320.png) · [Inspector](inspector-320.png) |

See the [earlier build](../evidence/baseline/) and [test log](../evidence/checks.txt) for comparison.
