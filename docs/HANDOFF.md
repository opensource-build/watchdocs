# Decision log and handoff

## WatchDocs v2.0.0

Implementation verification for Issues #2–#5 used commit `af96660663221ef898db78a1b2c264b820852656`. [Verification](QA.md) records 26 Node tests, 57 Chromium cases and 9 rootless Docker/Compose checks at that base, plus the separate Issue #6 documentation checks. Use the [deployment guide](../DEPLOYMENT.md) for the optional public build origin.

The [root README](../README.md) is the project showcase. The [gallery](screenshots/README.md) links to all 40 original captures under `public/screenshots/`. The package and container tag use 2.0.0. Serialized survey versions remain 1.0 for legacy input and 2.0 for current files.

## Earlier development checkpoints

- Gate 0. Verified main and captured the running baseline before edits. Keep Next, React, SVG, the existing icon library, shadcn and npm. Use file persistence so survey data can move between machines without a server or browser storage contract. The first development cycle preceded the v2.0.0 version assignment.
- Foundation checkpoint. The v2 schema and v1 migration use Zod. Clean-context browser comparison included decoded plan pixels, Thai text, geometry, viewport and opacity. A geometry test caught a missing separator in a quadratic path. Fixed and reran 19 unit cases. SVG validation includes decoded pixels and exact paths. Gate 1 stays open through negative-case retest.
- Design checkpoint. Keep DOM controls and world coordinates, share one SVG scene between editing, oblique projection and the downloadable snapshot. Retain the equipment artwork. Desktop and phone captures reviewed. Independent first pass requested stronger keyboard focus handling, non-overlapping insertions, endpoint cleanup and mobile guidance. Recheck on next build.
- Gates 1 and 2. Verified negative imports, migration, clean-profile equality, editing, read-only projection and rasterized SVG. Moving errors outside canvas layout stopped automatic fit from changing the viewport after an invalid import.
- Gate 3 review. Independent recheck met the nine-category threshold at 1440, 1280 and 390. Additional 320 px automation flagged Notes scroll focus. Added an explicit focusable region and moved actions outside the scrolling area. Retest with all four widths.
- Gates 4 and 5 in progress. Fixed order traversal, dangling edges and export of the placeholder field. Added real Node and production Playwright tests. Both final advisory runs returned zero matches. Next step is the full clean install and capture pass.
- Gate 3 completed. Independent reviewer repeated the phone panel and notes checks at 320 and 390 px. All nine scores met the threshold. The last focus correction removes a deferred callback that could steal focus from the next action.
- Gate 4 completed. A clean checkout with the same application source as c0cd6a8 passed 19 model cases, 11 production browser scenarios and all configured static checks. The separate timing harness was corrected to verify actual movement and zoom and ran five paired samples.
- Gate 5 completed. Reviewed package changes and published records, performed the limited tracked-tree check, reran both npm advisory commands and obtained a read-only recheck of the defensive changes.
- Gate 6. Reviewed 31 production screenshots and the two downloaded SVGs. The screenshot driver waits for stale feedback to disappear and retains relevant Save, Open and SVG feedback.
- Gate 7. Review the [gate decision](../RELEASE-READINESS.md) with the [test log](evidence/checks.txt) and [security scope](SECURITY.md). Publication, deployment and remote changes were outside that checkpoint’s scope.

## Reproduce

Use the [project repository](https://github.com/opensource-build/watchdocs) and the referenced source revision for each recorded result. The historical `candidate/watchdocs-v2-publication` branch started at `b4d255901e6ebff2a7326a06ca1008738379971f`. Earlier verification used the tree at `c0cd6a8`. Later work updated the timing driver, gallery and discovery metadata.

From a clean checkout at the revision you want to verify, run `npm ci --ignore-scripts`. Use Node 24 with npm. On Linux with Chromium installed at /usr/bin/chromium, run the full check sequence below.

```sh
npm run typecheck && npm run lint && npm test
npm run build
CHROMIUM_PATH=/usr/bin/chromium npm run e2e
npm audit --json
npm audit --omit=dev --json
npm start
```

For bundled Chromium, use `npx playwright install chromium` after dependency installation, then omit CHROMIUM_PATH. The browser suite expects an unused port 3360. Only set WATCHDOCS_TEST_PORT for a controlled local build. The configured override permits reusing an existing server. WATCHDOCS_CAPTURE=1 regenerates the gallery and sample SVGs. Review any new captures before committing.

Run `node --test tests/docker-origin.mjs` explicitly on a rootless Docker context with Compose. The suite builds disposable images and tests loopback HTTP inside isolated containers. Set `WATCHDOCS_BUILD_CA` if the build requires an approved PEM CA bundle. The gallery test checks five unique README captures and all 40 versioned entries in the screenshot index. See the [documentation QA result](QA.md#issue-6-documentation-qa).

Compare the checked-out revision with the historical baseline with these commands.

```sh
git rev-parse HEAD
git diff --stat b4d2559 HEAD
git diff --name-status b4d2559 HEAD
git ls-files
```

## Map for maintainers

- Page lifecycle and shared styling live in app. Tool components live in components/watchdocs. The drawing, catalog, inspector and library have their own modules under diagram. Shared controls are under components/ui. Toasts use Sonner.
- lib/project.ts owns project types and validation. Extend the migration tests before changing a serialized field. Keep lib/geometry.ts and the SVG renderer in agreement. Do not store a second graph for angled review.
- lib/files.ts handles downloads and raster verification. lib/formatting.ts owns document filtering and lib/simulate.ts owns local traversal. Startup and timing helpers live in scripts.
- The test matrix, baseline captures and final outputs are indexed in [QA](QA.md). The current source inventory can be regenerated with the Git commands above. No app-specific secrets or migrations are required.

## Remaining validation

Test on real touch devices, Safari and Firefox, verify assistive technology behavior and load-test larger field projects before widening support claims. Evaluate undo, multilanguage label collision handling and workflow import separately. Deployment was outside the scope of this verification.
