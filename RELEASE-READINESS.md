# WatchDocs v2.0.0 · Local candidate

The maintainer approved the README design for this local candidate. The package and image tag use 2.0.0. Survey files still use format 2.0. See the [showcase](README.md), [release notes](CHANGELOG.md) and [verification log](docs/QA.md).

## Current candidate · 2026-12-30 UTC

The implementation at `af96660663221ef898db78a1b2c264b820852656` includes Issues #2–#5. It passed typecheck, lint, production build, 26 Node tests, 57 Chromium E2E tests and 9 rootless Docker/Compose integration checks. The [QA log](docs/QA.md#final-implementation--2026-12-30-utc) records the exact scope and dependency measurements. These results apply to the implementation base.

Issue #6 groups five showcase screenshots in the README and retains all 40 in the [gallery](docs/screenshots/README.md). The gallery test verifies the five unique README captures, image descriptions and the complete index. The revised unit suite passes 26/26. See the [documentation QA](docs/QA.md#issue-6-documentation-qa) for the local render checks.

The evidence covers Linux Chromium and isolated rootless Docker on Linux amd64. Qualification on physical mobile devices, other browser engines, assistive technologies and large field projects remains open. There is no v2.0.0 release yet.

## Discovery revision · 2026-12-28 UTC

**PASS for local candidate verification** for the discovery changes following `2e26b0f`. The decision covers the file-based workflows in Linux Chromium. Public hosting, remote changes and wider platform support remain outside this decision.

| Gate | Result | Basis for this revision |
| --- | --- | --- |
| 0 · Baseline | PASS | Retained the [original baseline](docs/QA.md) at b4d2559. |
| 1 · Persistence | PASS | Clean-profile restore, edited JSON and image equality, legacy input and atomic rejection passed in the [fresh run](docs/evidence/checks-discovery.txt). |
| 2 · Drawing and review | PASS | Read-only 2.5D and both SVG downloads passed. Both regenerated SVGs matched the checked examples byte for byte. |
| 3 · Usability | PASS | [UI review](docs/UI.md) covers the mobile README correction and the guide. The workspace passed 28 automated accessibility states across four widths. |
| 4 · Engineering | PASS | Clean installation, typecheck, lint, 22 Node cases, production build and 13 Chromium scenarios passed. The opt-in guide case also passed on a separate local build. [QA details](docs/QA.md). |
| 5 · Defensive checks | PASS | [Both npm reports](docs/SECURITY.md) refreshed with zero matches. No lock changes. Default crawler restrictions and static data reviewed. |
| 6 · Documentation | PASS | At this checkpoint, the feature tour and [index](docs/screenshots/README.md) covered 40 captures. Local links, image decoding, both themes, [discovery settings](docs/DISCOVERY.md) and FAQ consistency checked. |
| 7 · Final review | PASS | Separate read-only Codex passes covered presentation, engineering and defensive controls. The implementer reconciled the pending files, tests, image comparisons and earlier evidence. The visual reviewer rechecked the corrected mobile summary. |

The [container checks](docs/QA.md#container-verification) passed on local Linux with an optional trusted CA bundle. The final image started as a non-root user and reported healthy. Compose configuration was checked without starting the stack. Real devices, other browser engines, screen readers and maximum-size loads remain unverified. Refresh advisories before distribution.

The prior [gallery log](docs/evidence/checks-v2.0.0.txt) records 20 Node and 12 browser cases before the discovery tests. Historical gates, timings and reviewer scores below retain their original scope.

## Earlier development gate decision

**PASS for the scoped development cycle** on 2026-12-27 UTC. The original clean production build used the application source represented by c0cd6a8a3dbffad7c41bb9bb8cd90de01ca97e81. The following table records those checks. The gallery links point to the corresponding views in the current tour. The earlier timing results and advisory checks apply to the original run.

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

## Scope of the earlier decision

- Modern desktop Chromium on isolated Linux with narrow viewports. Device hardware, native share sheets, other engines, screen readers and container builds remain unverified.
- File-based persistence. Save before leaving. Browser warnings can be suppressed by the browser. Downloads are unencrypted and their final location is outside the app's control. Other tools do not reopen their exports.
- The projection is schematic. Dense layouts need manual placement or zoom. Raster decoding can allocate memory before dimension checks. Maximum-size projects were not load-tested.
- Simulation reports graph order only. HTML formatting is filtered. There is no public-service hardening, user account system or deployment approval. Recheck published advisories before distribution.
