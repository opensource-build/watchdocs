import {test,expect,type Page} from "@playwright/test"
import {readFile} from "node:fs/promises"
import demo from "../public/east-annex.json"

const button=(p:Page,name:string)=>p.getByRole("button",{name,exact:true})
const click=async(p:Page,name:string)=>button(p,name).click()
const shot=async(p:Page,name:string)=>{
 if(!process.env.WATCHDOCS_CAPTURE)return
 await p.evaluate(()=>document.fonts.ready)
 await p.screenshot({path:"docs/screenshots/"+name+".png",animations:"disabled"})
}
async function getFile(p:Page,name:string){
 const [download]=await Promise.all([p.waitForEvent("download"),click(p,name)])
 return readFile(await download.path(),"utf8")
}
const save=async(p:Page)=>JSON.parse(await getFile(p,"Save"))
const canvas=(p:Page)=>p.getByRole("region",{name:"Survey canvas"})
const projectFile=(p:Page)=>p.locator('input[aria-label="Project file"]')
const jsonFile=(data:unknown)=>({name:"survey.json",mimeType:"application/json",buffer:Buffer.from(JSON.stringify(data))})
const errors:string[]=[]
async function start(p:Page){
 p.on("console",m=>{if(["warning","error"].includes(m.type()))errors.push(m.text())})
 p.on("pageerror",e=>errors.push(e.message))
 await p.route("**/*",r=>{
 const url=new URL(r.request().url())
 if(url.hostname==="127.0.0.1")return r.continue()
 errors.push("External request "+url.hostname);return r.abort()
 })
 await p.goto("/")
 await expect(p.locator("[data-device]")).toHaveCount(5)
 await expect(p.locator("output")).not.toHaveText("100%")
 await p.evaluate(()=>document.fonts.ready)
}
test.beforeEach(async({page})=>{errors.length=0;await start(page)})
test.afterEach(()=>expect(errors).toEqual([]))
async function readSvg(p:Page,xml:string,angled:boolean){
 const parsed=await p.evaluate(async source=>{
 const doc=new DOMParser().parseFromString(source,"image/svg+xml")
 const img=new Image()
 img.src=URL.createObjectURL(new Blob([source],{type:"image/svg+xml"}))
 await img.decode()
 const context=document.createElement("canvas")
 context.width=img.naturalWidth;context.height=img.naturalHeight
 const ctx=context.getContext("2d")!
 ctx.drawImage(img,0,0)
 const data=ctx.getImageData(0,0,context.width,context.height).data
 let filled=0
 for(let i=3;i<data.length;i+=4)if(data[i]>200)filled++
 return {error:doc.querySelector("parsererror")?.textContent,filled,plan:doc.querySelector("image")?.getAttribute("href"),
 devices:doc.querySelectorAll("[data-device]").length,content:doc.documentElement.textContent,
 transform:doc.querySelector("image")?.parentElement?.getAttribute("transform"),
 path:doc.querySelector('[data-item="c4"] path')?.getAttribute("d")}
 },xml)
 expect(parsed.error).toBeUndefined()
 expect(parsed.plan).toBe(demo.canvas.backgroundImage.src)
 expect(parsed.filled).toBeGreaterThan(300000)
 expect(parsed.devices).toBe(5)
 expect(parsed.path).toBe("M464 134 L605 134 L605 448 L746 448")
 expect(parsed.content).toContain("C-01 → SW-01 / P08")
 expect(parsed.content).toContain("CAM-01 กล้องหน้าประตู")
 expect(parsed.content).toContain("Allow 2 m service loop.")
 expect(parsed.transform).toBe(angled?"matrix(1 .22 -.46 .74 0 0)":null)
}

test("exact project, plan and edits survive download and clean-profile import",async({page,browser,baseURL})=>{
 await shot(page,"editor")
 const cam=page.locator("[data-device=cam1]")
 const loc=(await cam.boundingBox())!
 await page.mouse.move(loc.x+loc.width/2,loc.y+24)
 await page.mouse.down();await page.mouse.move(loc.x+loc.width/2+42,loc.y+44,{steps:6});await page.mouse.up()
 const field=page.getByLabel("Label",{exact:true})
 await expect(field).toHaveValue(demo.devices[0].label)
 await field.press("End");await field.pressSequentially(" & West")
 await expect(field).toBeFocused()
 await page.getByLabel("Device notes").fill("Bracket A\nCheck lens")
 await shot(page,"inspector")
 await click(page,"Zoom in")
 await click(page,"Plan")
 await page.getByRole("slider").press("ArrowLeft")
 await shot(page,"floor-plan")
 const raw=await getFile(page,"Save")
 const data=JSON.parse(raw)
 expect(data.canvas.backgroundImage).toEqual(demo.canvas.backgroundImage)
 expect(data.devices[0].x).toBeGreaterThan(demo.devices[0].x+35)
 expect(data.devices[0].label).toBe(demo.devices[0].label+" & West")
 expect(data.canvas.zoom).toBeGreaterThan(1)
 expect(data.canvas.backgroundOpacity).toBeCloseTo(.85)
 await shot(page,"save")
 const other=await browser.newContext({baseURL,viewport:{width:1440,height:900}})
 const fresh=await other.newPage()
 await start(fresh)
 await expect(fresh.locator("[data-device=cam1]")).toHaveText(demo.devices[0].label)
 fresh.once("dialog",d=>d.accept())
 const chooser=fresh.waitForEvent("filechooser")
 await click(fresh,"Open")
 await (await chooser).setFiles({name:"saved.json",mimeType:"application/json",buffer:Buffer.from(raw)})
 await expect(fresh.locator("[data-device=cam1]")).toHaveText(data.devices[0].label)
 await shot(fresh,"open")
 const pixels=await fresh.locator("image").evaluate(async el=>{
 const img=new Image()
 img.src=el.getAttribute("href")!
 await img.decode()
 const ctx=document.createElement("canvas").getContext("2d")!
 ctx.drawImage(img,0,0)
 return [img.width,img.height,...ctx.getImageData(22,22,1,1).data]
 })
 expect(pixels).toEqual([900,600,50,77,97,255])
 expect(await save(fresh)).toEqual(data)
 expect(await getFile(fresh,"SVG")).toContain("&amp; West")
 await other.close()
})

test("preview is derived, read-only and both SVGs decode",async({page})=>{
 const before=await save(page)
 await readSvg(page,await getFile(page,"SVG"),false)
 await click(page,"2.5D")
 await expect(button(page,"Save")).toHaveCount(0)
 await expect(page.getByLabel("Project name")).toBeDisabled()
 const device=page.locator("[data-device=sw]")
 await expect(device).toHaveAttribute("transform","translate(402.36 201.24)")
 await shot(page,"angled")
 await readSvg(page,await getFile(page,"SVG"),true)
 await device.click()
 await page.keyboard.press("Delete")
 await click(page,"Zoom in")
 await click(page,"2D")
 expect(await save(page)).toEqual(before)
})

test("rejects invalid projects atomically and accepts v1 and empty",async({page})=>{
 const saved=await save(page)
 for(const bad of [
 {...demo,version:"4"}, {},{...demo,devices:[]},
 {...demo,devices:demo.devices.map(d=>({...d,type:"unlisted"}))},
 {...demo,canvas:{...demo.canvas,backgroundImage:{width:30,height:20,src:"data:image/png;base64,QUJD"}}},
 {...demo,canvas:{...demo.canvas,backgroundImage:{...demo.canvas.backgroundImage,width:30}}},
 {...demo,connections:[...demo.connections,demo.connections[0]]},
 ]){
 await projectFile(page).setInputFiles(jsonFile(bad))
 await expect(page.locator("main").getByRole("alert")).toContainText("kept")
 expect(await save(page)).toEqual(saved)
 await expect(page.locator("main").getByRole("alert")).toHaveCount(0)
 }
 await projectFile(page).setInputFiles({...jsonFile({}),buffer:Buffer.alloc(10485761)})
 await expect(page.locator("main").getByRole("alert")).toContainText("10 MiB")
 await projectFile(page).setInputFiles({...jsonFile({}),buffer:Buffer.from("{")})
 await expect(page.locator("main").getByRole("alert")).toContainText("Invalid JSON")
 await shot(page,"import-error")
 expect(await save(page)).toEqual(saved)
 const v1=JSON.parse(JSON.stringify(demo))
 delete v1.name;delete v1.canvas.panLocked;delete v1.canvas.backgroundImage
 v1.version="1.0"
 page.once("dialog",d=>d.dismiss())
 await projectFile(page).setInputFiles(jsonFile(v1))
 await expect(page.getByText("Reading file…")).toHaveCount(0)
 expect(await save(page)).toEqual(saved)
 page.once("dialog",d=>d.accept())
 await projectFile(page).setInputFiles(jsonFile(v1))
 await expect(page.locator("image")).toHaveCount(0)
 const migrated=await save(page)
 expect(migrated.devices).toEqual(demo.devices)
 expect(migrated.version).toBe("2.0")
 page.once("dialog",d=>d.accept())
 await click(page,"New survey")
 await expect(page.getByText("Blank survey")).toBeVisible()
 await expect(button(page,"SVG")).toBeDisabled()
 const empty=await save(page)
 expect(empty.devices).toEqual([])
 await shot(page,"empty")
 await click(page,"Plan")
 await page.locator('[aria-label="Floor plan file"]').setInputFiles({name:"plan.png",mimeType:"image/png",buffer:Buffer.from(demo.canvas.backgroundImage.src.split(",")[1],"base64")})
 await expect(page.locator("image")).toHaveAttribute("href",demo.canvas.backgroundImage.src)
 page.once("dialog",d=>d.accept())
 await projectFile(page).setInputFiles(jsonFile(empty))
 await expect(page.getByText("Blank survey")).toBeVisible()
})

test("create, wire, route, annotate, hide and recover equipment",async({page})=>{
 page.once("dialog",d=>d.accept())
 await click(page,"New survey")
 await click(page,"Router");await click(page,"Back to equipment");await click(page,"Switch")
 const nodes=page.locator("[data-device]")
 const positions=await nodes.evaluateAll(els=>els.map(el=>el.getAttribute("transform")))
 expect(positions[0]).not.toBe(positions[1])
 await click(page,"Connect")
 await page.getByLabel("Cable type").selectOption("fiber")
 await nodes.first().click();await nodes.last().click()
 await page.getByLabel("Routing").selectOption("curved")
 await page.getByLabel("Label",{exact:true}).fill("Optical / B")
 await page.getByLabel("Animate flow").check()
 await expect(page.locator("animateMotion")).toHaveCount(1)
 await shot(page,"cables")
 await canvas(page).focus()
 await page.keyboard.press("t")
 await canvas(page).click({position:{x:90,y:110}})
 await page.getByRole("textbox",{name:"Note",exact:true}).fill("First\nSecond")
 await click(page,"Region")
 await canvas(page).click({position:{x:100,y:290}})
 await page.getByLabel("Region name").fill("Closet")
 await nodes.first().click()
 await page.getByLabel("Visible").uncheck()
 await expect(nodes).toHaveCount(1)
 await click(page,"Objects")
 await page.getByText("Hidden",{exact:true}).click()
 await page.getByLabel("Visible").check()
 const data=await save(page)
 expect(data.devices).toHaveLength(2)
 expect(data.connections[0]).toMatchObject({label:"Optical / B",connectionType:"fiber",routingType:"curved",animated:true})
 expect(data.textBoxes[0].content).toBe("First\nSecond")
 expect(data.regions[0].name).toBe("Closet")
 page.once("dialog",d=>d.accept())
 await click(page,"Delete")
 expect((await save(page)).connections).toHaveLength(0)
})
