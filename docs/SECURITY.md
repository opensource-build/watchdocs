# Defensive review

## Candidate dependency check · 2026-12-30 UTC

At `af96660`, npm audit reported zero known matches for the full and production dependency trees. Exact-version GitHub Advisory Database queries for Next.js 16.5.3, DOMPurify 3.5.2, React 19.2.5 and React DOM 19.2.5 also returned no matches. The checks cover published package advisories at the time of the run. The container operating system is outside their scope.

The container build accepts an optional HTTPS origin. Unset builds discourage indexing. Apply network or proxy access controls to protect a private deployment. See [deployment](../DEPLOYMENT.md#https-and-indexing) and [QA](QA.md).

## Discovery revision · 2026-12-28 UTC

Both npm audit commands in the table below exited 0 again. Their reports matched the saved candidate JSON byte for byte. The lock and manifest are unchanged from 2e26b0f. All 364 dependency entries have registry.npmjs.org URLs and integrity fields. The earlier 56-record comparison remains dated to its original review. These checks cover npm advisories, without a container OS or historical secrets scan.

A separate read-only reviewer confirmed the local indexing defaults and the use of static public data for structured answers. The guide and software schemas escape less-than characters before inline serialization. The [browser checks](evidence/checks-discovery.txt) cover the default build and an explicit test origin. The guide never reads workspace drafts. Crawler instructions provide no authorization. Keep sensitive projects on a restricted installation.

## Earlier application review

**Scope and date** — 2026-12-27 UTC, the WatchDocs checkout, declared npm packages and isolated local production build with synthetic content. This is a review of defensive controls and published advisories. No remote target testing, execution of user content, customer data, credentials or deployments. No security guarantee.

## Published advisories and provenance

The sole package manifest and v3 lock were examined at b4d2559 and on the candidate. Both baseline reports showed 11 package entries, including inherited findings (one critical, eight high, two moderate). The [advisory comparison](evidence/advisories.md) maps each of the 56 underlying records to a public GitHub Advisory Database page, severity, affected range, patches and disposition. Compared published version ranges to exact locked versions using semver. All 56 applied to at least one older lock entry, none to a retained candidate version. The [extracted metadata](evidence/cross-check.json) and the reports below preserve the evidence. Titles and dependency paths are in the npm JSON.

| Command | Baseline | Candidate |
| --- | --- | --- |
| npm audit --json | [Exit 1](evidence/baseline-all.json) | [Exit 0](evidence/final-all.json) |
| npm audit --omit=dev --json | [Exit 1](evidence/baseline-production.json) | [Exit 0](evidence/final-production.json) |

Both candidate checks reported zero matches. These are registry results for one lock at one point in time. No forced audit fix or rule suppression was used.

| Group | Impact and applicability | Resolution |
| --- | --- | --- |
| Next 16.2.0, critical aggregate | The standalone server uses the App Router and static rendering. Treat framework request, server component and cache handling reports as relevant. Windows, Pages Router, middleware, custom rewrites, server actions and image optimization paths described in other records are absent or disabled here. | Updated within Next 16 to 16.5.3. Kept standalone output, restored build type checks. |
| parse5 7.3.0, high, inherited via hast-util-raw | Old raw Markdown pipeline processed user-supplied text. | Removed that chain. Marked 18.4.4 parses GFM and DOMPurify 3.5.2 applies one formatting allowlist to the result and HTML. |
| Zod 3.25.76, high | No earlier application imports found. New project validation requires a maintained parser. | Adopted 4.6.7 at the new boundary. Tests exercise both formats. |
| Sharp 0.34.5, high | Optional Next image dependency. Plans decode in the browser. Server optimization is disabled. | Next resolves 0.35.6. |
| PostCSS 8.4.31 and 8.5.10, browserslist, nanoid and source-map-js, high aggregate | Build/stylesheet processing dependencies. No custom server CSS compilation from editor text. | Locked patched framework and build versions, including PostCSS 8.5.23 and 8.5.35. |
| baseline-browser-mapping and semver, moderate | Compatibility and tooling paths. No user version-query input in the application. | Targeted compatible updates to 2.11.46 and 7.8.6. |

[Package inventory](evidence/packages.tsv) lists path, version, usage, relationship, license and previous version. Candidate has 50 direct runtime and 13 direct development declarations, 364 non-root locked entries including platform variants, versus 360 previously. 108 old paths removed. Dependency additions for development supply ESLint with TypeScript rules, Playwright and axe-core. Node's test runner handles unit checks. All candidate lock tarballs resolve over HTTPS to registry.npmjs.org with SHA-512 integrity metadata and declared licenses. New expressions include BlueOak-1.0.0 in glob tooling and the MPL-2.0 or Apache-2.0 choice for DOMPurify. No project license change.

No candidate lock entry is flagged deprecated or as having an install script. The baseline flagged Sharp. Installations used --ignore-scripts. Build, test, timing and startup scripts were inspected. No package-lifecycle execution is required for the verified Linux build. No independent attestation of publisher identity, full transitive source review, conclusion about every maintainer's activity, container scan or legal clearance. Native binaries and downloaded build fonts remain supply-chain inputs. Use the lockfile and recheck advisories before distribution.

## Application boundaries

These are implementation findings and controls, distinct from package matches. Severity is the reviewer's assessment of the pre-change condition.

| ID and priority | Observation and impact | Change and verification |
| --- | --- | --- |
| FILE-1 high | Diagram Save was a toast and old JSON omitted plans. Import must never replace good data before validation. | lib/project.ts, lib/files.ts and playground-diagram.tsx constrain size, type, IDs, coordinates, styles, graph references, device catalog, image signatures, dimensions and browser decoding before confirmation. Browser tests compare the whole project after rejection, cancellation and clean-context restoration. |
| DOC-1 high | preview-view.tsx rendered raw input in the document and loaded third-party examples. | Local examples. lib/formatting.ts allows structural markup and limited attributes. Only HTTP(S) links, with isolated new tabs in preview. Media, styles and forms omitted. Checked headings, emphasis, ordinary excluded controls and relative links in rendering and filtered download. Source sharing and Markdown download intentionally retain source text. |
| NOTE-1 medium | Rich paste and direct HTML export carried external markup. | fast-note.tsx handles paste as text, cancels drop, seeds constant content once, filters HTML at export and uses fixed font choices. Formatting and downloaded text tested. Editor still depends on browser contenteditable and legacy editing commands. |
| DRAW-1 medium | Multiple hand-built SVG and editor paths could disagree on output encoding. | Serialize cloned native SVG using XMLSerializer. React text nodes carry labels. Validated raster data URLs supply images. Verified ampersands, Thai labels, exact image strings, XML parse, decoded pixels and both projections. |
| FLOW-1 medium | A placeholder field could be included in workflow snapshots. | Redact the secret key during JSON serialization. Label the field as a placeholder. Verify omission in downloaded JSON. Simulation visits graph nodes without executing config or sending requests. Other values, including variables, remain in clear text. |
| CONF-1 low | Deployment guidance suggested database credentials despite no data backend. | Removed unnecessary settings and proposed credential examples. Tracked path and text-pattern review for key files, private key markers, token prefixes and credential assignments found only example guidance before revision and no confirmed secret. No values recorded. This is a limited current-tree check, not a historical secret scan. |

There is no application authentication, authorization service, database API or server-side survey processing. WatchDocs serves a public sample. Local files are unencrypted. Sharing is an explicit browser action. No application logging of documents or device values was identified. The optional unused chart primitive accepts trusted developer styling and is outside the user document path. No dedicated secret scanner was installed. TypeScript, ESLint, npm checks, browser assertions and an independent read-only defensive diff review with recheck were used.

Remaining limits include browser memory allocation when loading a raster header before explicit decode, very large documents affecting responsiveness, native sharing permissions and externally opened links. Use trusted static plans and synthetic workflow configurations. Inspect exports before distributing them. Avoid public hosting without a separate access policy.
