# Running WatchDocs locally

WatchDocs ใช้งานผ่านเบราว์เซอร์ได้โดยไม่ต้องตั้งค่าฐานข้อมูล กด **Save** เพื่อดาวน์โหลดไฟล์ JSON และใช้ **Open** เพื่อเปิดงานเดิม บันทึกงานก่อนปิดหรือรีเฟรชแท็บเสมอ

## Verified local path

Use Node 24 and npm 11. From the candidate's root directory run the following commands.

```sh
npm ci --ignore-scripts
npm run build
npm start
```

Visit [localhost:3000](http://localhost:3000). Set PORT to change the port. The start script copies public and static assets into Next's standalone output and binds to 127.0.0.1. The output directory must be writable. Use a separate checkout for simultaneous development and production runs. Build-time font downloads require network access. A failed download or failed build must be resolved before serving.

No PostgreSQL, .env file, migration or reverse proxy is needed. The previous database guide described a proposal. No application route implements that integration. Download the survey file to persist a plan. Other tabs do not share edits.

## Container templates

For a local image, run `docker build -t watchdocs:local-check .` with BuildKit. If the build network requires an additional trusted certificate authority, supply the approved PEM CA bundle from outside the checkout.

```sh
docker build --secret id=build_ca,src=/path/to/trusted-ca-bundle.pem -t watchdocs:local-check .
```

The optional mount is available to npm and the font downloader only during their build steps. Supply public CA certificates only. Keep private keys out of the build. Leave TLS verification enabled.

The Compose template was validated with `docker compose config -q`. Compose expects an existing external watchdocs-net, maps port 3355 and includes Traefik labels for an example host. Review those settings before any use. The standalone server in the container listens on its container interface. Use a private network and an access-controlled HTTPS gateway for any shared installation. The app has no sign-in or authorization layer. Clipboard and native share features depend on secure browser contexts and user permissions.

No image was published, container deployed, database provisioned or public host configured in this cycle.

## Search visibility

Leave `WATCHDOCS_SITE_URL` blank for local builds. The optional setting enables public indexing at build time. The [search and sharing guide](docs/DISCOVERY.md) explains the supported URLs and metadata. A robots directive does not protect a private installation.
