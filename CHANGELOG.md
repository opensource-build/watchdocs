# Changes

## v2.0.0 · Unreleased

### Candidate release notes

WatchDocs v2.0.0 brings a portable floor-plan survey, 2.5D review, document preview, field notes and workflow simulation into one local workspace. Survey JSON embeds the floor plan and supports migration of legacy 1.0 files. The current survey format remains 2.0.

- Track unsaved changes separately for each tool. Restoring the baseline clears that tool's warning. Opening a valid Survey file establishes a new Survey baseline. A requested download does not clear the warning. (#2)
- Preserve workflow results on tool switches and clear them after a graph edit. (#3)
- Remove 47 unused component and hook files and 30 direct runtime dependencies. Measured generated CSS fell 44.18% with static JavaScript size unchanged. (#4)
- Accept optional `WATCHDOCS_SITE_URL` in Docker and Compose builds. Unset builds retain private indexing defaults. Invalid origins fail the build. (#5)
- Group five linked product captures in the README and retain the complete 40-image gallery and historical QA evidence. (#6)

### Earlier changes in this candidate

- Allow a trusted CA bundle during container builds, make public assets readable by the runtime user and keep health checks on loopback. Correct the manifest icon size to match the 1024 × 1024 PNG.
- Restore the README cover, tagline, badges and topic links. Include a separate social preview and [repository settings](docs/DISCOVERY.md).
- Add a static field guide, visible FAQs, structured software and source details, a plain-text reference and opt-in public indexing. The default build needs no domain.
- Remove nonessential metadata from the embedded sample plan and verify the generated images without changing their decoded pixels.

- Set the package and container image version to 2.0.0. Saved surveys still use format 2.0.
- Capture a [40-image gallery](docs/screenshots/README.md) covering both themes, four tools and desktop and phone layouts. The [capture script](tests/workspace.spec.ts) uses the package version in every gallery filename.

- Open and save portable, validated surveys with embedded raster plans. Import older 1.0 exports with explicit defaults.
- Review a survey in an angled view and export either view as SVG. Use a shared drawing for equipment, multiline notes, cables and regions.
- Keep drafts while switching tools. Use the Objects list for hidden equipment, keyboard controls and small screens.
- Replace simulated persistence messages with actual downloads. Show local workflow order and explain missing triggers, disconnected branches and cycles.
- Filter HTML and Markdown previews and format note downloads. HTML export is filtered and paste into Notes uses plain text. Remote media and arbitrary styles are excluded.
- Restore lint and build-time type checks, update dependencies and add unit and production browser verification.

See the [verification report](docs/QA.md) and [release decision](RELEASE-READINESS.md).
