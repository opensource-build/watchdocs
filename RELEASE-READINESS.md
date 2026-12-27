# WatchDocs v2.0.0 · Local candidate

The package and container image use 2.0.0. The survey file format remains 2.0. See the [feature tour](README.md), [screenshot index](docs/screenshots/README.md) and [verification log](docs/QA.md). No push, tag, deployment or public release.

The [v2.0.0 check log](docs/evidence/checks-v2.0.0.txt) records successful type checking, lint, 20 Node tests, production build and 12 browser scenarios. The current gallery contains 40 images. The historical review below is limited to its original scope.

## Earlier development gate decision

**PASS for the scoped development cycle** on 2026-12-27 UTC. The original clean production build used the application source at c0cd6a8a3dbffad7c41bb9bb8cd90de01ca97e81. The following table records those checks. The gallery links point to the corresponding views in the current tour. The earlier timing results and advisory checks apply to the original run.

| Gate | Result | Evidence |
| --- | --- | --- |
| 0 · Baseline | PASS | [Baseline and acceptance matrix](docs/QA.md) and [15 captures](docs/evidence/baseline/). Missing tests and broken lint recorded as failures. |
| 1 · Persistence | PASS | [Project model](docs/ARCHITECTURE.md), [sample](public/east-annex.json) and [clean-context and rejection tests](tests/workspace.spec.ts). Exact JSON comparison, image byte equality, decoded pixel, legacy migration, invalid-file preservation. |
| 2 · Drawing and review | PASS | [2D](public/screenshots/editor-v2.0.0.png), [2.5D](public/screenshots/angled-v2.0.0.png) and downloaded [2D](docs/evidence/survey.svg) and [angled SVGs](docs/evidence/angled.svg). Same equipment anchors and routes, independent navigation, editing disabled in preview. |
| 3 · Usability | PASS | [Independent rubric](docs/UI.md). All nine rechecked categories scored 4 or 5. Corrected keyboard focus, targets, contrast, recovery and mobile layout. No outstanding major issue identified in the tested workflows. |
| 4 · Engineering | PASS | [Clean command log](docs/evidence/checks.txt), [timing data](docs/evidence/performance.json) and [functional matrix](docs/QA.md). 19 unit and 11 production browser cases, including 28 axe state checks. No failures or skips. |
| 5 · Defensive review | PASS | [Scope, controls and residual risks](docs/SECURITY.md), [56 published records](docs/evidence/advisories.md), [full](docs/evidence/final-all.json) and [production](docs/evidence/final-production.json) advisory reports. No remaining reported matches or known high or critical blocker from these checks. |
| 6 · Documentation | PASS | [README](README.md), [guide](docs/GUIDE.md), [screenshot index](docs/screenshots/README.md), [changes](CHANGELOG.md), [local setup](DEPLOYMENT.md) and [handoff](docs/HANDOFF.md). |
| 7 · Candidate review | PASS | Reviewed diff from b4d2559, production screenshots, downloads, test logs, package changes and docs together. Repeated typecheck, lint, tests, build and 11 production scenarios after correcting the timing driver. |

## Review roles

Separate read-only Codex reviewers covered visual design and interaction, functional engineering, and defensive control changes. The implementer corrected issues and reran the checks. Reviewers rechecked the equipment and workflow regressions, export filtering and phone focus. The final mobile pass at 320×640 and 390×844 confirmed panel dismissal, keyboard activation of preview, scrolling to the final note line, Tab to Save and HTML download. These are agent reviews, without external human or penetration-test endorsement.

## Scope of the decision

- Modern desktop Chromium on isolated Linux with narrow viewports. Device hardware, native share sheets, other engines, screen readers and container builds remain unverified.
- File-based persistence. Save before leaving. Browser warnings can be suppressed by the browser. Downloads are unencrypted and their final location is outside the app's control. Other tools do not reopen their exports.
- The projection is schematic. Dense layouts need manual placement or zoom. Raster decoding can allocate memory before dimension checks. Maximum-size projects were not load-tested.
- Simulation reports graph order only. HTML formatting is filtered. There is no public-service hardening, user account system or deployment approval. Recheck published advisories before distribution.
