# Interface review

## Discovery revision · 2026-12-28 UTC

A separate read-only reviewer flagged a clipped README summary at 320 px. Four short descriptions now replace that table. Mobile screenshot groups use pairs and the save caption wraps on a small screen. The reviewer confirmed the summary at 320 and 390 px. A local Marked and Chromium check decoded 47 README images and measured both page and individual table widths at 320, 390 and 1280 px without horizontal overflow. The guide and branding were reviewed at phone and desktop widths. These checks used local renders. GitHub's native apps may lay out Markdown differently.

## Earlier workspace assessment

Three passes covered the main implementation, revalidation and a targeted focus check. An independent read-only Codex reviewer used headless Chromium with synthetic content. The implementer also reviewed screenshots and exercised controls with Playwright and axe-core. The numeric ratings below are the reviewer's judgments. They are not a human usability study or a claim of conformance.

| Category | First → recheck | Evidence |
| --- | --- | --- |
| Visual hierarchy | 5 → 5 | [Survey](../public/screenshots/editor-v2.0.0.png) gives the plan most of the page. File actions sit above the tool strip. |
| Layout and density | 4 → 4 | [Laptop survey](../public/screenshots/survey-1280-v2.0.0.png) and [workflow](../public/screenshots/simulation-v2.0.0.png). All six seed nodes fit at 1280 after correction. Summaries are small at fit zoom. |
| Typography and Thai | 4 → 4 | [Markdown](../public/screenshots/markdown-v2.0.0.png) and [inspector](../public/screenshots/inspector-v2.0.0.png) show Thai shaping and Latin port codes. SVG and JSON checks retained the Unicode strings. |
| Consistency | 4 → 4 | [Document](../public/screenshots/html-v2.0.0.png) and [drawing](../public/screenshots/angled-v2.0.0.png) use the same nav, mode buttons, accents and named actions. |
| Task usability | 3 → 4 | [Objects](../public/screenshots/objects-v2.0.0.png) exposes concealed items. Locate node centered Notify Ops on desktop and phone. Editing, save and reopening were verified. |
| Distinctiveness | 5 → 5 | [Angled survey](../public/screenshots/angled-v2.0.0.png) uses restrained equipment depth, a real plan and upright labels. The equipment symbols and plan carry the information. Subjective aesthetic judgment. |
| Interaction states | 4 → 4 | [Empty](../public/screenshots/empty-v2.0.0.png), [import rejection](../public/screenshots/import-error-v2.0.0.png), [confirmation](../public/screenshots/open-v2.0.0.png), pressed modes, disabled SVG on blank and mobile read-only hints. |
| Responsiveness | 3 → 4 | [Stacked editor](../public/screenshots/preview-390-v2.0.0.png), [phone overview](../public/screenshots/survey-390-v2.0.0.png), [zoomed detail](../public/screenshots/zoom-390-v2.0.0.png) and [narrow inspector](../public/screenshots/inspector-320-v2.0.0.png). Five zoom steps bring 390 px survey text to about 102% scale. |
| Accessibility | 3 → 4 | Mobile keyboard traversal, direct selection through Objects, 28 px effective workflow hit widths after locating a node and visible inset focus outlines. Tested representative WCAG A and AA rules as described below. |

## Corrections

| Severity and screen | Observation | Correction and recheck |
| --- | --- | --- |
| Major · survey | Initial 390 px panel covered the next toolbar focus targets. | Make the obscured area inert and move focus inside the panel. Tab moved from Close to Search to Router to Switch. Escape returned to canvas. A later capture pass exposed a focus race on immediate mode change. Focus is now restored during the layout commit. |
| Major · workflow | At 1280 the inspector hid the last node. At 65% the ports were about 9 px and Delete about 14 px. | Adapt initial scale, use compact nodes, Fit workflow and Locate node. Expand pointer targets independently of painted dots. Reviewer saw six desktop nodes and measured 28 px hit widths after locating. |
| Major · survey | Overlapping new devices could produce a zero-length route. Dense phone overview made labels hard to inspect. | Offset insertion, expose Objects and numeric editing, show tool hints and zoom. Reviewer measured 120 world units between new devices. |
| Medium · workflow | Clear text contrast was 3.53 to 1 in light mode. Wiring hints described a drag gesture. | Darken the foreground and describe sequential output and input activation. Rechecked with axe and a real connection. |
| Medium · preview | Tab references pointed to missing panels. Mobile rendered content lacked keyboard scrolling. | Use pressed mode buttons and a named focusable region. Verify source and rendered panes in each mode. |
| Medium · notes | At 320 px, the scrolling page did not expose a keyboard target. Floating buttons obscured part of the page. | Focusable named page and separate action row. Rechecked at 320 and 390. |
| Medium · file feedback | An inline rejection banner resized the viewport, changing saved zoom even after rejection. | Overlay the message. Project equality now includes view state after each rejection. |

## Accessibility scope

The browser suite runs axe-core tags wcag2a, wcag2aa, wcag21a, wcag21aa and wcag22aa at four widths across seven states. Checks include light and dark survey, angled view, both previews, notes and simulated order. Tests also check document width and keyboard activation. Inspector controls and the Objects list provide alternatives to dragging. Controls have visible hover, focus and active cues.

Relevant WCAG 2.2 considerations include 1.4.3 contrast, 1.4.10 reflow for surrounding controls, 2.1.1 keyboard, 2.4.7 visible focus, 2.4.11 unobscured focus, 2.5.7 dragging alternatives, 2.5.8 target sizing and 4.1.2 accessible names and roles. The drawing is spatial and requires zoom or the list on small screens. SVG text contrast depends on the uploaded image and chosen colors. Physical touch hardware, assistive technologies and user testing with native Thai readers were not covered.
