import { FILE_LIMIT, IMAGE_LIMIT, MAX_SIDE, parseProject, type Plan } from "./project"

export function download(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob)
  const link = document.createElement("a")
  link.href = url
  link.download = filename
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 30000)
}

async function decode(src: string): Promise<Plan> {
  const bytes = atob(src.slice(src.indexOf(",") + 1))
  if (bytes.length > IMAGE_LIMIT) throw Error("Plan exceeds 5 MiB.")
  const kind = bytes.startsWith("\x89PNG\r\n\x1a\n")
    ? "png"
    : bytes.startsWith("\xff\xd8\xff")
      ? "jpeg"
      : bytes.startsWith("RIFF") && bytes.slice(8, 12) === "WEBP"
        ? "webp"
        : null
  if (!kind || !src.startsWith("data:image/" + kind + ";base64,"))
    throw Error("Choose a PNG, JPEG or WebP plan.")
  const img = new Image()
  await new Promise<void>((resolve, reject) => {
    img.onload = () => resolve()
    img.onerror = () => reject(Error("Cannot load this plan."))
    img.src = src
  })
  const { naturalWidth: width, naturalHeight: height } = img
  if (!width || !height || Math.max(width, height) > MAX_SIDE || width * height > 16_000_000)
    throw Error("Plan exceeds 8192 px per side or 16 megapixels.")
  await img.decode()
  return { src, width, height }
}

export async function readPlan(file: File) {
  if (file.size > IMAGE_LIMIT) throw Error("Plan exceeds 5 MiB.")
  const src = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result))
    reader.onerror = () => reject(Error("Cannot read plan."))
    reader.readAsDataURL(file)
  })
  return decode(src)
}

export async function readProject(file: File) {
  if (file.size > FILE_LIMIT) throw Error("Project exceeds 10 MiB.")
  const p = parseProject(
    JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(await file.arrayBuffer())),
  )
  const image = p.canvas.backgroundImage
  if (image) {
    const actual = await decode(image.src)
    if (actual.width !== image.width || actual.height !== image.height)
      throw Error("Plan dimensions do not match.")
  }
  return p
}
