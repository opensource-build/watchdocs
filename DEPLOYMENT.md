# Deploy WatchDocs v2.0.0

WatchDocs is an unreleased candidate. These commands apply to a source checkout containing the v2.0.0 candidate changes.

## Development and standalone Node.js

Use Node.js 24 and npm. The verified candidate used Node 24.24.0 and npm 12.2.3. Dependency installation needs access to the npm registry or a populated cache. Production builds fetch assets from Google Fonts.

```sh
npm ci --ignore-scripts
npm run dev -- --hostname 127.0.0.1
```

Open [localhost:3000](http://localhost:3000). Stop the development server and use the production output for self-hosting.

```sh
npm run build
npm start
```

The standalone startup script copies `public/` and `.next/static/` into `.next/standalone/`. Run it from the repository root with a writable build output. It defaults to loopback at [127.0.0.1:3000](http://127.0.0.1:3000). Override with shell environment variables, for example `PORT=3300 WATCHDOCS_HOST=127.0.0.1 npm start`. Changing the bind address can expose the server to other clients. See [the environment template](.env.example).

## Docker image

Use Docker with BuildKit. Build locally and bind the published port to loopback for a local session.

```sh
docker build -t watchdocs:2.0.0 .
docker run --rm --name watchdocs-local \
  -p 127.0.0.1:3355:3355 watchdocs:2.0.0
```

Open [127.0.0.1:3355](http://127.0.0.1:3355). Stop the foreground container with Ctrl+C. The image uses Node 24 Alpine and runs the standalone server as UID 1001. It sets `NODE_ENV=production`, `NEXT_TELEMETRY_DISABLED=1`, `PORT=3355` and `HOSTNAME=0.0.0.0` inside the container. The health check probes container loopback on port 3355, so keep that port unless you also adapt the probe.

If your build network requires a trusted PEM CA bundle, supply public CA certificates from outside the checkout using the optional BuildKit mount. The mount is used by npm and the font downloader during build. Keep TLS verification enabled.

```sh
docker build --secret id=build_ca,src=/path/to/trusted-ca-bundle.pem \
  -t watchdocs:2.0.0 .
```

## Docker Compose

The [Compose template](docker-compose.yml) builds the local image, joins the external `watchdocs-net` network and publishes host port 3355 to container port 3355 on host interfaces. It also sets `TZ=UTC`. For loopback-only access, replace the port mapping in your local configuration with `127.0.0.1:3355:3355` before starting. Compose expects the network to exist. Create it once if needed.

```sh
docker network create watchdocs-net
docker compose config -q
docker compose up -d --build
docker compose ps
docker compose down
```

Run the start and stop commands separately. `down` stops and removes the project's containers and leaves the external network in place. The [QA record](docs/QA.md) describes the tested Compose configuration and the isolated rootless container runs.

## HTTPS and indexing

For a shared install, use an HTTPS reverse proxy and apply your access policy there or at the network boundary. The app has no account or authorization layer. If the proxy joins `watchdocs-net`, it can reach the service on port 3355. Remove the public host port mapping for a proxy-only deployment. The template includes Traefik hints for an example hostname and resolver. Adapt them to your proxy or disable them. Clipboard and native sharing depend on browser support, permissions and a secure context.

The default build discourages indexing through `noindex, nofollow` and `robots.txt`, omits public canonical URLs and returns 404 for `/sitemap.xml`. These directives are crawler preferences. Protect private installations with access controls.

For an approved public site, configure a canonical HTTPS origin during build. Use a lowercase host with no credentials, path, query or fragment. The build accepts an optional trailing slash and nondefault port. Invalid values fail the build.

```sh
WATCHDOCS_SITE_URL=https://watchdocs.example.com npm run build

docker build --build-arg WATCHDOCS_SITE_URL=https://watchdocs.example.com \
  -t watchdocs:2.0.0 .

WATCHDOCS_SITE_URL=https://watchdocs.example.com docker compose up -d --build
```

Use the command that matches your deployment. Rebuild after changing or removing the origin. The value controls generated metadata and crawler routes. Configure the hostname, TLS and proxy separately. See [discovery settings](docs/DISCOVERY.md) for the affected routes.

## Project files

Save each tool's output and verify the download before leaving. Work remains in the tab until you save it separately. Survey JSON contains the plan and equipment details in plain form. Store it with the same access controls as your other site records.
