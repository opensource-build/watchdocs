import process from "node:process"
import { cpSync } from "node:fs"
const dir = ".next/standalone"
for (const assets of ["public", ".next/static"]) cpSync(assets, dir + "/" + assets, { recursive: true })
process.env.HOSTNAME = process.env.WATCHDOCS_HOST || "127.0.0.1"
await import("../.next/standalone/server.js")
