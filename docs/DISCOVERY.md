# WatchDocs search and sharing settings

## Repository profile

The [README](../README.md) includes the [cover](../public/branding/cover-v2.0.0.png), seven local badges, topic links, a feature comparison and five showcase images. The [gallery](screenshots/README.md) links to all 40 captures. The Releases badge links to the GitHub release index. Review the version and technology labels when the package or runtime changes.

A Git push does not update GitHub's About panel, topics or social preview. Maintainers can use the following values in the repository profile.

**Suggested About description**

> Open-source network diagram and CCTV site survey tool. Map cameras, cables and switch ports on a floor plan, review a 2.5D drawing and hand over an editable project.

**Suggested GitHub topics**

```text
network-diagram network-topology cctv site-survey floor-plan network-documentation
network-engineering security-camera diagram-editor svg-export markdown-preview
html-preview field-notes workflow-simulation self-hosted nextjs typescript docker
```

Use the repository's **About** settings for the description and [topics](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/classifying-your-repository-with-topics). Leave the website field blank until an approved public site exists.

For **Settings → Social preview**, use the [1280 × 640 PNG](../public/branding/social-preview-v2.0.0.png). This separate image fits GitHub's [sharing dimensions](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/customizing-your-repositorys-social-media-preview). The wider README cover stays in the repository.

## Web metadata

The current build works without a public domain. Leave `WATCHDOCS_SITE_URL` unset for a private or local installation. The app has no built-in access control. Robots directives are requests to cooperating crawlers. Protect private installations at the network and hosting layers.

| Resource | Default local build | Build with an approved public origin |
| --- | --- | --- |
| Workspace and [guide](../app/guide/page.tsx) | Descriptive titles, summaries, noindex and nofollow | Index and follow, per-page canonical URL, Open Graph URL and social image, large X card |
| [robots.txt](../app/robots.ts) | Disallows crawling | Allows crawling and points to the sitemap |
| [sitemap.xml](../app/sitemap.ts) | Returns HTTP 404 | Lists the workspace and guide |
| [llms.txt](../app/llms.txt/route.ts) | Relative paths and public repository URL | Absolute site links and public repository URL |

The website's robots file only applies to the origin that serves it. GitHub manages its own indexing rules. Set the optional origin in the **build** environment only after approving public access. It must be an HTTPS origin with a lowercase host and no credentials, path, query or fragment. Rebuild after changing or removing it. A runtime-only environment change will not update prerendered metadata. For containers, pass the origin as a Docker build argument or set it for Compose when rebuilding. See [HTTPS and indexing](../DEPLOYMENT.md#https-and-indexing).

## Answers and attribution

[Shared source data](../lib/discovery.ts) describes the software, source repository, author, version and license. The guide renders the same seven questions and answers visible in its FAQPage JSON-LD and plain-text reference. No user documents or live survey data are included. The reference is optional. Crawlers decide what to index and cite. See [Google's guidance on AI search](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide).

Use `npm test` to check URL validation, card dimensions and gallery coverage. After a production build, run `npm run e2e -- -g "field guide"` with the same build environment to compare the rendered guide with the metadata and crawler responses. See the [local setup](../DEPLOYMENT.md) for the full test environment.
