# Changes

## v2.0.0 · Unreleased

- Set the package and container image version to 2.0.0. Saved surveys still use format 2.0.
- Add a [feature tour](README.md) with 40 captioned browser screenshots covering both themes, four tools and desktop and phone layouts. The [capture script](tests/workspace.spec.ts) uses the package version in every gallery filename.

- Open and save portable, validated surveys with embedded raster plans. Import older 1.0 exports with explicit defaults.
- Review a survey in an angled view and export either view as SVG. Use a shared drawing for equipment, multiline notes, cables and regions.
- Keep drafts while switching tools. Use the Objects list for hidden equipment, keyboard controls and small screens.
- Replace simulated persistence messages with actual downloads. Show local workflow order and explain missing triggers, disconnected branches and cycles.
- Filter HTML and Markdown previews and format note downloads. HTML export is filtered and paste into Notes uses plain text. Remote media and arbitrary styles are excluded.
- Restore lint and build-time type checks, update dependencies and add unit and production browser verification.

See the [verification report](docs/QA.md) and [release decision](RELEASE-READINESS.md).
