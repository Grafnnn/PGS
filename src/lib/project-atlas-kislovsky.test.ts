import { describe, expect, it } from "vitest";
import { projectAtlasR25Response } from "./project-atlas-r25-response";

const version = "kislovsky-v31";
const prefix = `/model-assets/${version}/`;
const next = "kislovsky-v33";
function get(file: string, init?: RequestInit) {
  const parts = file.split("/");
  return projectAtlasR25Response(new Request("https://pgs.local" + prefix + parts.map(encodeURIComponent).join("/"), init), parts, version);
}

describe("Kislovsky public Atlas 31", () => {
  it("serves the model and supporting pages with release-scoped policies", async () => {
    for (const page of ["index.html", "SPECIFICATIONS.html", "RD_REMARKS.html"]) {
      const response = await get(page, { method: "HEAD" });
      expect(response.status).toBe(200);
      expect(response.headers.get("content-security-policy")).toContain(`font-src https://pgs.local${prefix}`);
    }
    const worker = await get("service-worker.js", { method: "HEAD" });
    expect(worker.status).toBe(200);
    expect(worker.headers.get("service-worker-allowed")).toBe(prefix);
    expect((await get("assets/fonts/GolosText-Regular.woff2", { method: "HEAD" })).headers.get("content-type")).toBe("font/woff2");
  });

  it("serves Unicode drawing and workbook paths and excludes working materials", async () => {
    const file = "albums/источник-8d37cd4a13c23d67.pdf";
    const pdf = await get(file, { headers: { Range: "bytes=0-4" } });
    expect(pdf.status).toBe(206);
    expect(await pdf.text()).toBe("%PDF-");
    expect((await get(file, { headers: { Range: "bytes=999999999-" } })).status).toBe(416);
    const xlsx = await get("specifications/Спецификация Кисловского 31.xlsx", { method: "HEAD" });
    expect(xlsx.status).toBe(200);
    expect(xlsx.headers.get("content-type")).toBe("application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
    for (const excluded of ["Контроль/MANIFEST_SHA256.txt", "data/IMPORT_MARKER.json",
      "rd_remarks_final/Первичные расчётные опоры 31.json", "rd_remarks_final/ПВ4 — кровельная проходка, макет 31.1.glb"]) {
      expect((await get(excluded)).status).toBe(404);
    }
  });
});

describe("Kislovsky public Atlas 33", () => {
  function get33(file: string, init?: RequestInit) {
    const parts = file.split("/");
    return projectAtlasR25Response(new Request("https://pgs.local/model-assets/kislovsky-v33/" + parts.map(encodeURIComponent).join("/"), init), parts, next);
  }

  it("serves the feeder sources and network worksheets without exposing work files", async () => {
    expect((await get33("NETWORKS.html", { method: "HEAD" })).status).toBe(200);
    const tsv = await get33("networks/ЭОМ — 13 фидеров и исходные листы 33.tsv", { method: "HEAD" });
    expect(tsv.status).toBe(200);
    expect(tsv.headers.get("content-type")).toBe("text/tab-separated-values; charset=utf-8");
    const pdf = await get33("albums/источник-25b158be001e6917.pdf", { headers: { Range: "bytes=0-4" } });
    expect(pdf.status).toBe(206);
    expect(await pdf.text()).toBe("%PDF-");
    expect((await get33("service-worker.js", { method: "HEAD" })).headers.get("service-worker-allowed")).toBe("/model-assets/kislovsky-v33/");
    expect((await get33("networks/ЭОМ короба R32 — контуры и Z.json")).status).toBe(404);
    expect((await get33("Контроль/MANIFEST_SHA256.txt")).status).toBe(404);
  });
});

describe("Kislovsky public Atlas 33 visibility update", () => {
  const scoped = "/model-assets/kislovsky-v33-ui1/";
  function getUi(file: string, init?: RequestInit) {
    const parts = file.split("/");
    return projectAtlasR25Response(new Request("https://pgs.local" + scoped + parts.map(encodeURIComponent).join("/"), init), parts, "kislovsky-v33-ui1");
  }

  it("serves the compact path under its own URL and worker scope", async () => {
    const entry = await getUi("index.html");
    expect(entry.status).toBe(200);
    const html = await entry.text();
    expect(html).toContain('href="project/compact_visibility_path.css"');
    expect(html).toContain('src="project/compact_visibility_path.js"');
    const js = await getUi("project/compact_visibility_path.js", { method: "HEAD" });
    expect(js.headers.get("etag")).toBe('"fe3ae174b44e44021fe9f4e3c5165623e68fdf0c6b41bc3cb9e6c2c263a256a6"');
    const css = await getUi("project/compact_visibility_path.css", { method: "HEAD" });
    expect(css.headers.get("etag")).toBe('"847ef5f284ceb1eaa58fe1995fb1124ad1b98f450caf7bcfbb2770dcd7258dcf"');
    expect((await getUi("service-worker.js", { method: "HEAD" })).headers.get("service-worker-allowed")).toBe(scoped);
    expect((await getUi("Контроль/MANIFEST_SHA256.txt")).status).toBe(404);
  });
});

describe("Kislovsky public Atlas 43", () => {
  const scoped = "/model-assets/kislovsky-v43/";
  function get43(file: string, init?: RequestInit) {
    const parts = file.split("/");
    return projectAtlasR25Response(new Request("https://pgs.local" + scoped + parts.map(encodeURIComponent).join("/"), init), parts, "kislovsky-v43");
  }

  it("serves the checked album and workbook from the new scope only", async () => {
    const workbook = await get43("specifications/Спецификация Кисловского 31.xlsx", { method: "HEAD" });
    expect(workbook.status).toBe(200);
    expect(workbook.headers.get("etag")).toBe('"2a1832929d72866053c7a7876a081ff22ec87e1d0de63ccc4001d88c096904c8"');
    const album = await get43("rd_remarks_final/Кисловский — альбом замечаний 43.pdf", { headers: { Range: "bytes=0-4" } });
    expect(album.status).toBe(206);
    expect(album.headers.get("etag")).toBe('"3d2cad3b2235f9811ce0609b2345eb316344c922c4dd8b1fde136215f0027a40"');
    expect(await album.text()).toBe("%PDF-");
    expect((await get43("service-worker.js", { method: "HEAD" })).headers.get("service-worker-allowed")).toBe(scoped);
    for (const file of ["Контроль/MANIFEST_SHA256.txt", "import_map.json", "data/IMPORT_MARKER.json",
      "rd_remarks_final/ПВ4 — кровельная проходка, макет 31.1.glb", "networks/ЭОМ короба R32 — контуры и Z.json"]) {
      expect((await get43(file)).status).toBe(404);
    }
  });
});

describe("Kislovsky public Atlas 46", () => {
  const scoped = "/model-assets/kislovsky-v46/";
  function get46(file: string, init?: RequestInit) {
    const parts = file.split("/");
    return projectAtlasR25Response(new Request("https://pgs.local" + scoped + parts.map(encodeURIComponent).join("/"), init), parts, "kislovsky-v46");
  }

  it("serves the checked workbook, table and album without exposing control files", async () => {
    const release = await get46("data/release-info.js");
    expect(await release.text()).toMatch(/"source_release":\s*"46"/);
    const workbook = await get46("specifications/Спецификация Кисловского 46.xlsx", { method: "HEAD" });
    expect(workbook.status).toBe(200);
    expect(workbook.headers.get("etag")).toBe('"138cda18f2a5c78a01cf019296db417e55598bb10e1ed02fa717b4ae5207d024"');
    const table = await get46("specifications/Спецификация Кисловского 46.tsv", { method: "HEAD" });
    expect(table.status).toBe(200);
    expect(table.headers.get("etag")).toBe('"c62cd82739914390607181ee7a3e2acc74329ddf19d63b5337b0ef6327b7647b"');
    const album = await get46("rd_remarks_final/Кисловский — альбом замечаний, проверка после 45.pdf", { headers: { Range: "bytes=0-4" } });
    expect(album.status).toBe(206);
    expect(album.headers.get("etag")).toBe('"9b64fb12a2129094c61c008198338dd65aa34195106424882c8190c3f1d63d99"');
    expect(await album.text()).toBe("%PDF-");
    expect((await get46("service-worker.js", { method: "HEAD" })).headers.get("service-worker-allowed")).toBe(scoped);
    for (const file of ["Контроль/MANIFEST_SHA256.txt", "import_map.json", "data/IMPORT_MARKER.json",
      "rd_remarks_final/ПВ4 — кровельная проходка, макет 31.1.glb"]) expect((await get46(file)).status).toBe(404);
  });
});
