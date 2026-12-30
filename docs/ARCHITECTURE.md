# Architecture and interchange

The main Next.js page mounts the survey first. A separate static [field guide and search metadata](DISCOVERY.md) use public examples only. React Activity keeps visited views in memory while suspending hidden effects. The editor owns the model and transient tool, inspection and pointer state. Device artwork and the catalog remain separate from controls. Keyboard shortcuts belong to the focused canvas. Changing tools never writes a project to storage. Theme preferences may persist independently.

Each tool compares its working data with a baseline and reports its state to `app/page.tsx`. The workspace registers a browser leave warning while any tool reports unsaved changes. Restoring a baseline clears only that tool's flag. An accepted Survey import sets a new Survey baseline. Download requests preserve dirty state.

## File boundary

`lib/project.ts` defines the schema, serialization and cascading removal. `lib/files.ts` reads local files and dispatches downloads. Only commit a replacement after successful decoding, schema and graph checks, plan verification, catalog validation and confirmation. Errors leave the previous state available. Browser download requests cannot prove that a user kept a file.

The [canonical example](../public/east-annex.json) uses UTF-8 JSON with a 10 MiB read and save limit.

| Field | Meaning |
| --- | --- |
| version, name | Literal string 2.0 and survey name |
| canvas | Positive zoom, screen-space panOffset, panLocked, gridEnabled, snapToGrid, gridSize, backgroundOpacity and nullable backgroundImage |
| backgroundImage | Original raster bytes in src as a base64 data URL plus decoded width and height |
| devices | Up to 500 equipment objects with world-space box, rotation, catalog type, category, label, colors, visibility, lock and string properties |
| connections | Up to 1,000 typed cables with two device IDs, label fraction, style, routing and motion settings |
| textBoxes, regions | Up to 200 each. Notes keep multiline content and text styling. Regions keep bounds and border style |
| flowAnimations | Legacy metadata retained on round trips. The editor animates individual cables |

The original 1.0 export includes a canvas and five arrays. Its optional exportedAt is informational. Migration sets name to Imported survey, backgroundImage to null and panLocked to false. The previous format did not include floor-plan bytes. Reattach a matching plan manually. Unsupported versions, missing required data, invalid references, duplicate IDs, invalid dimensions and unknown equipment fail before replacement. See the schema for field bounds. Older files exceeding current limits need adjustment in a separate copy.

## Geometry

World coordinates start at the plan's top-left. The screen transform multiplies by zoom then adds the pan offset. Drag deltas divide by zoom before optional grid rounding. Devices store the upper-left of their unrotated boxes. Connections reference centers. Straight, orthogonal and quadratic paths share one routing function in `lib/geometry.ts`.

The oblique view maps (x, y) to (x − 0.46y, 0.22x + 0.74y). Floor, region outlines and cable paths use this affine transform. Icons, text and callouts stay upright at mapped anchors. Shallow equipment faces rise above their bases. The review camera is independent of saved 2D navigation. There is no duplicate graph.

`components/watchdocs/diagram/drawing.tsx` renders the SVG scene. Export clones the scene without selection or animation, derives bounds and serializes the DOM as XML. The result is a snapshot. The JSON remains the editable master. Layout is manual, so long text, crowded symbols or crossings may need repositioning. Static SVG viewers use available fonts.

## Other tools

Preview parses Markdown with Marked, applies the same DOMPurify formatting allowlist as HTML and renders the result. Notes uses native contenteditable and browser formatting commands with a filtered HTML download. Simulation uses a topological traversal with trigger checks and cycle detection. Its result survives tool switches while the graph is unchanged. Node or edge edits invalidate the result. The app has no persistence API or workflow execution worker. The static plain-text discovery route serves public documentation.

## Extending storage

Use the Survey JSON contract as the persistence boundary. An external adapter can serialize the current project and validate a loaded project with `lib/project.ts` before invoking the existing replacement flow. A database-backed extension would need its own API, access policy, storage model and confirmed save semantics. Keep drafts and downloaded project data separate from the public discovery metadata.

## Build and discovery

Next.js generates standalone output. `scripts/start.mjs` assembles assets and starts the local server. The Docker image copies the same output into its runner. `lib/discovery.ts` validates the optional build origin used in the static page metadata and crawler routes. See [deployment](../DEPLOYMENT.md#https-and-indexing) for the publication policy.
