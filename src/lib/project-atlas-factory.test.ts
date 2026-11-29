import { describe, expect, it } from "vitest";
import { GET as getAsset } from "@/app/model-assets/proizvodstvenny-korpus-r1-0/[...asset]/route";
import { GET as getUpdatedAsset } from "@/app/model-assets/proizvodstvenny-korpus-r1-0-1/[...asset]/route";
import { GET as getCurrentAsset } from "@/app/model-assets/proizvodstvenny-korpus-r1-1/[...asset]/route";
import { GET as getTerrainAsset } from "@/app/model-assets/proizvodstvenny-korpus-r1-2/[...asset]/route";
import { GET as getInterfaceAsset } from "@/app/model-assets/proizvodstvenny-korpus-r1-3/[...asset]/route";
import { GET as getRebarCardAsset } from "@/app/model-assets/proizvodstvenny-korpus-r1-3-1/[...asset]/route";
import { GET as getCoordinationAsset } from "@/app/model-assets/proizvodstvenny-korpus-r1-4/[...asset]/route";
import { GET as getRefinedAsset } from "@/app/model-assets/proizvodstvenny-korpus-r1-4-1/[...asset]/route";
import { GET as getAlias } from "@/app/models/[slug]/route";
import { getProject3dModel } from "./project-3d-model";

const slug = "proizvodstvenny-korpus";
const origin = "https://pgs.local";
const prefix = "/model-assets/proizvodstvenny-korpus-r1-0/";
const updatedPrefix = "/model-assets/proizvodstvenny-korpus-r1-0-1/";
const currentPrefix = "/model-assets/proizvodstvenny-korpus-r1-1/";
const terrainPrefix = "/model-assets/proizvodstvenny-korpus-r1-2/";
const interfacePrefix = "/model-assets/proizvodstvenny-korpus-r1-3/";
const rebarCardPrefix = "/model-assets/proizvodstvenny-korpus-r1-3-1/";
const coordinationPrefix = "/model-assets/proizvodstvenny-korpus-r1-4/";
const refinedPrefix = "/model-assets/proizvodstvenny-korpus-r1-4-1/";
const asset = (file: string, headers?: HeadersInit) =>
  getAsset(new Request(origin + prefix + file, { headers }), { params: { asset: file.split("/") } });

describe("Factory atlas R1.0", () => {
  it("publishes only the named atlas alias and preserves private project lookup", async () => {
    const response = await getAlias(new Request(origin + "/models/" + slug + "?next=https://offsite.test"), { params: { slug } });
    expect(response.status).toBe(307);
    expect(response.headers.get("location")).toBe(refinedPrefix + "index.html");
    expect(response.headers.get("cache-control")).toBe("no-store");
    const unknown = await getAlias(new Request(origin + "/models/" + slug + "-r0-3"), { params: { slug: slug + "-r0-3" } });
    expect(unknown.status).toBe(404);
    expect(getProject3dModel({ id: slug, name: "Factory atlas" })).toBeNull();
  });

  it("serves the sealed manifest and scopes the worker and local fonts", async () => {
    const manifest = await asset("MANIFEST.json");
    expect(manifest.status).toBe(200);
    expect(manifest.headers.get("etag")).toBe('"28a54194b8e2f7f4ebc40b6648422602b116a7177e633f036cefe385d01595a9"');
    expect((await manifest.json()).files).toHaveLength(35229);
    const html = await asset("index.html");
    expect(html.headers.get("content-security-policy")).toContain("font-src " + origin + prefix);
    await html.body?.cancel();
    const worker = await asset("service-worker.js");
    expect(worker.headers.get("service-worker-allowed")).toBe(prefix);
    expect(worker.headers.get("cache-control")).toBe("public, no-cache");
    await worker.body?.cancel();
    const font = await asset("assets/fonts/GolosText-Regular.woff2");
    expect(font.headers.get("content-type")).toBe("font/woff2");
    await font.body?.cancel();
  });

  it("returns byte ranges from drawings, not files from other projects", async () => {
    const pdf = await asset("albums/pdf-04.pdf", { range: "bytes=0-4" });
    expect(pdf.status).toBe(206);
    expect(pdf.headers.get("content-range")).toMatch(/^bytes 0-4\/\d+$/);
    expect(await pdf.text()).toBe("%PDF-");
    expect((await asset("albums/pdf-04.pdf", { range: "bytes=999999999-" })).status).toBe(416);
    expect((await asset("albums/absent.pdf")).status).toBe(404);
    expect((await asset("albums/../secret")).status).toBe(404);
  });

  it("serves the corrected drawing links in the remarks data", async () => {
    const response = await asset("data/rd_remarks_final.js");
    expect(response.status).toBe(200);
    expect(response.headers.get("etag")).toBe('"47d6ddea3f3502fd5530a34f94d7721f4ee2eb2023215de627c6c6fac5abb63b"');
    const text = await response.text();
    const data = JSON.parse(text.match(/^window\.ATLAS_REMARKS\s*=\s*(\{.*\});$/m)![1]);
    const remarks: { id: string; sheet_links: { href: string }[] }[] = data.items;
    expect(remarks).toHaveLength(1034);
    expect(remarks.every(item => item.sheet_links.length > 0)).toBe(true);
    expect(remarks.reduce((count, item) => count + item.sheet_links.length, 0)).toBe(1930);
    expect(remarks.find(item => item.id === "\u041a\u041e\u041b-655")?.sheet_links.map(link => link.href))
      .toEqual(["albums/pdf-07.pdf#page=26", "albums/pdf-04.pdf#page=37"]);
  });

  it("mounts the updated atlas and its added pages without changing the original release", async () => {
    const updated = (name: string, method = "HEAD") =>
      getUpdatedAsset(new Request(origin + updatedPrefix + name, { method }), { params: { asset: name.split("/") } });
    const manifest = await updated("MANIFEST.json", "GET");
    expect(manifest.status).toBe(200);
    expect(manifest.headers.get("etag")).toBe('"4b69ffd92b3361062c8c3ed7f938f8bf9860956b74940fad688efc21264f7093"');
    expect((await manifest.json()).files).toHaveLength(35234);
    const original = await asset("MANIFEST.json");
    expect((await original.json()).release).toBe("R1.0");
    expect((await asset("rebar-model.html")).status).toBe(404);
    for (const name of ["project/rebar.html", "rebar-model.html"]) {
      const html = await updated(name);
      expect(html.status).toBe(200);
      expect(html.headers.get("content-security-policy")).toContain("font-src " + origin + updatedPrefix);
    }
    expect((await updated("service-worker.js")).headers.get("service-worker-allowed")).toBe(updatedPrefix);
    const pdf = await updated("albums/pdf-07.pdf");
    expect(pdf.headers.get("etag")).toBe((await getAsset(new Request(origin + prefix + "albums/pdf-07.pdf", { method: "HEAD" }), { params: { asset: ["albums", "pdf-07.pdf"] } })).headers.get("etag"));
  });

  it("serves R1.1 in its own scope while preserving the old rebar asset path", async () => {
    const current = (name: string, method = "HEAD", headers?: HeadersInit) =>
      getCurrentAsset(new Request(origin + currentPrefix + name, { method, headers }), { params: { asset: name.split("/") } });
    const manifest = await current("MANIFEST.json", "GET");
    expect(manifest.status).toBe(200);
    expect(manifest.headers.get("etag")).toBe('"afaa745b391c6d31426241acb3a4ea4aa5638dda77347ed7a1fe465411f8293f"');
    const data = await manifest.json();
    expect(data.release).toBe("R1.1");
    expect(data.files).toHaveLength(36856);
    const css = (await current("rebar-model.html")).headers.get("content-security-policy");
    expect(css).toContain("font-src " + origin + currentPrefix);
    expect(css).not.toContain(origin + updatedPrefix);
    expect((await current("service-worker.js")).headers.get("service-worker-allowed")).toBe(currentPrefix);
    expect((await current("data/rebar_blocks/REBAR-FM52.js")).status).toBe(200);
    const oldMesh = "data/catalogue_blocks/REBAR-FM52.js";
    expect((await current(oldMesh)).status).toBe(404);
    expect((await getUpdatedAsset(new Request(origin + updatedPrefix + oldMesh, { method: "HEAD" }), {
      params: { asset: oldMesh.split("/") }
    })).status).toBe(200);
    const pdf = await current("albums/pdf-05.pdf", "GET", { range: "bytes=0-4" });
    expect(pdf.status).toBe(206);
    expect(await pdf.text()).toBe("%PDF-");
  });

  it("mounts the reviewed terrain, dimensions and reinforcement release in a separate scope", async () => {
    const next = (name: string, method = "HEAD", headers?: HeadersInit) =>
      getTerrainAsset(new Request(origin + terrainPrefix + name, { method, headers }), { params: { asset: name.split("/") } });
    const manifest = await next("MANIFEST.json", "GET");
    expect(manifest.status).toBe(200);
    expect(manifest.headers.get("etag")).toBe('"f5328fe0855442b1abde7815a95557e111f4ac7c4e0b27e909126fa26f9e4d76"');
    const data = await manifest.json();
    expect(data.release).toBe("R1.2");
    expect(data.files).toHaveLength(36873);
    const worker = await next("service-worker.js");
    expect(worker.headers.get("service-worker-allowed")).toBe(terrainPrefix);
    const html = await next("index.html", "GET");
    expect(html.headers.get("content-security-policy")).toContain("font-src " + origin + terrainPrefix);
    expect(await html.text()).toContain("project/rebar-card-links.js");
    const pdf = await next("albums/pdf-30.pdf", "GET", { range: "bytes=0-4" });
    expect(pdf.status).toBe(206);
    expect(await pdf.text()).toBe("%PDF-");
  });

  it("serves the collision registry and the model reinforcement overlay in the R1.3 scope", async () => {
    const next = (name: string, method = "GET") =>
      getInterfaceAsset(new Request(origin + interfacePrefix + name, { method }), { params: { asset: name.split("/") } });
    const manifest = await next("MANIFEST.json");
    expect(manifest.headers.get("etag")).toBe('"c96704a5eb6c857e415ddab4a0ef047fa00e15a992a3b09f901021cb9facf088"');
    expect((await manifest.json()).files).toHaveLength(36878);
    const html = await next("index.html");
    expect(html.headers.get("content-security-policy")).toContain("font-src " + origin + interfacePrefix);
    const body = await html.text();
    expect(body).toContain("RD_REMARKS.html?mode=clashes");
    expect(body).toContain("project/rebar-world.js");
    expect((await next("project/rebar-world.js", "HEAD")).status).toBe(200);
    expect((await next("service-worker.js", "HEAD")).headers.get("service-worker-allowed")).toBe(interfacePrefix);
    const oldHtml = await getTerrainAsset(new Request(origin + terrainPrefix + "index.html"), { params: { asset: ["index.html"] } });
    expect(await oldHtml.text()).not.toContain("project/rebar-world.js");
  });

  it("uses one reinforcement action for the factory card", async () => {
    const assetFor = (name: string) => getRebarCardAsset(new Request(origin + rebarCardPrefix + name), { params: { asset: name.split("/") } });
    const manifest = await assetFor("MANIFEST.json");
    expect(manifest.headers.get("etag")).toBe('"b95b29bf23234db1f66d00b97ee5ebed0b70dc5eee51717bf8655aaea4de4e17"');
    expect((await manifest.json()).files).toHaveLength(36878);
    expect(await (await assetFor("project/texts.js")).text()).toContain('"features":{"rebar":false}');
    expect(await (await assetFor("index.html")).text()).toContain("project/rebar-card-links.js");
    expect(await (await assetFor("project/rebar.html")).text()).toContain("839");
    const worker = await assetFor("service-worker.js");
    expect(worker.headers.get("service-worker-allowed")).toBe(rebarCardPrefix);
  });

  it("serves the IFC coordination report with its public sources in the R1.4 scope", async () => {
    const assetFor = (name: string, range?: string) =>
      getCoordinationAsset(new Request(origin + coordinationPrefix + name, {
        headers: range ? { Range: range } : undefined,
      }), { params: { asset: name.split("/") } });
    const manifest = await assetFor("MANIFEST.json");
    expect(manifest.headers.get("etag")).toBe('"4e02638d3d4c9b4635cfb861cc262ba43a38d1cf5568d0fe729fe1d43a06f7b0"');
    const files = (await manifest.json()).files as { path: string }[];
    expect(files).toHaveLength(36880);
    expect(files.map(({ path }) => path)).toContain("project/ifc-coordination.html");
    expect(files.some(({ path }) => /\.(?:ifc|ifczip|bcf|bcfzip)$/i.test(path))).toBe(false);

    const report = await assetFor("project/ifc-coordination.html");
    expect(report.status).toBe(200);
    expect(report.headers.get("content-security-policy")).toContain("font-src " + origin + coordinationPrefix);
    const html = await report.text();
    expect(html).toContain("Координация IFC");
    expect(html).toContain("предпроверка");
    const link = html.match(/href="\.\.\/(albums\/pdf-\d{2}\.pdf)#page=\d+"/);
    expect(link).not.toBeNull();
    const pdf = await assetFor(link![1], "bytes=0-4");
    expect(pdf.status).toBe(206);
    expect(await pdf.text()).toBe("%PDF-");

    const previousReport = await getRebarCardAsset(new Request(origin + rebarCardPrefix + "project/ifc-coordination.html"), {
      params: { asset: ["project", "ifc-coordination.html"] },
    });
    expect(previousReport.status).toBe(404);
    const worker = await assetFor("service-worker.js");
    expect(worker.headers.get("service-worker-allowed")).toBe(coordinationPrefix);
    expect(await (await assetFor("assets/offline-manifest.js")).text()).toContain("project/ifc-coordination.html");
  });

  it("serves the R1.4.1 interface with its own manifest and offline scope", async () => {
    const assetFor = (name: string, headers?: HeadersInit) =>
      getRefinedAsset(new Request(origin + refinedPrefix + name, { headers }), { params: { asset: name.split("/") } });
    const manifest = await assetFor("MANIFEST.json");
    expect(manifest.status).toBe(200);
    expect(manifest.headers.get("etag")).toBe('"dcd66cf5e107877e06651a1cbb2f67d45180fee13b1d6a7e8a985f12ab14e00f"');
    const sealed = await manifest.json() as { release: string; files: { path: string }[] };
    expect(sealed.release).toBe("R1.4.1");
    expect(sealed.files).toHaveLength(36880);
    expect(sealed.files.some(({ path }) => /\.(?:ifc|ifczip|bcf|bcfzip)$/i.test(path))).toBe(false);

    const about = await assetFor("ABOUT.html");
    expect(about.status).toBe(200);
    expect(about.headers.get("content-security-policy")).toContain("font-src " + origin + refinedPrefix);
    expect(await about.text()).toContain("листов и фрагментов ПД");

    const worker = await assetFor("service-worker.js");
    expect(worker.status).toBe(200);
    expect(worker.headers.get("service-worker-allowed")).toBe(refinedPrefix);
    await worker.body?.cancel();
    expect(await (await assetFor("assets/offline-manifest.js")).text()).toContain("pkg-7410a6d69488");

    for (const filename of ["project/collisions-data.js", "data/rd_remarks_final.js"]) {
      const source = await assetFor(filename);
      expect(source.status).toBe(200);
      const script = await source.text();
      expect(script.match(/Проверить пространственную привязку по проектной документации\./g)).toHaveLength(438);
      expect(script).not.toContain("Проверить пространственную привязку по рабочей документации.");
    }

    const pdf = await assetFor("albums/pdf-07.pdf", { Range: "bytes=0-4" });
    expect(pdf.status).toBe(206);
    expect(await pdf.text()).toBe("%PDF-");
    const previous = await getCoordinationAsset(new Request(origin + coordinationPrefix + "MANIFEST.json"), {
      params: { asset: ["MANIFEST.json"] },
    });
    expect(previous.headers.get("etag")).toBe('"4e02638d3d4c9b4635cfb861cc262ba43a38d1cf5568d0fe729fe1d43a06f7b0"');
    await previous.body?.cancel();
  });
});
