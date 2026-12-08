import { readFile, readdir } from "node:fs/promises";
import { runInNewContext } from "node:vm";
import { describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
import { middleware } from "@/middleware";
import { LEGACY_ATLAS_RELEASES, LEGACY_DOU_ATLAS_RELEASES, LEGACY_GOLUBOE_ATLAS_RELEASES, legacyAtlasDestination, legacyAtlasWorker } from "./project-atlas-legacy";

import { projectAtlasR25Response } from "./project-atlas-r25-response";

const current = "/model-assets/troitsk-r25v12-18/";
const old = "/model-assets/troitsk-r25v8-ui8/";
const currentDou = "/model-assets/dou200-r1-27/";
const currentGoluboe = "/model-assets/goluboe-vodovod-r1-2-terrain-snapshot/";
const url = (path: string) => new URL(path, "https://pgs.local");

describe("legacy atlas links", () => {
  it.each(["barashi-panikadilo-history-20261204-decor", "barashi-panikadilo-history-r2", "barashi-panikadilo-history-r3-2"] as const)(
    "isolates the historical atlas worker and serves only its public sources: %s", async (version) => {
    const prefix = `/model-assets/${version}/`;
    const get = (file: string, init?: RequestInit) =>
      projectAtlasR25Response(new Request(url(prefix + file), init), file.split("/"), version);
    const worker = await get("service-worker.js", { method: "HEAD" });
    expect(worker.status).toBe(200);
    expect(worker.headers.get("service-worker-allowed")).toBe(prefix);
    const albums = ["albums/bar-04-97.pdf", "albums/historical-details.pdf"];
    if (version === "barashi-panikadilo-history-r3-2") {
      albums.push("albums/r32-joint-review.pdf", "albums/r32-second-tier-swags.pdf");
      expect((await get("ids/pickId_journal.jsonl")).status).toBe(404);
    }
    for (const file of albums) {
      const album = await get(file, { headers: { Range: "bytes=0-4" } });
      expect(album.status).toBe(206);
      expect(await album.text()).toBe("%PDF-");
      expect((await get(file, { headers: { Range: "bytes=999999999-" } })).status).toBe(416);
    }
    expect((await get("albums/4154b.webp", { method: "HEAD" })).headers.get("content-type")).toBe("image/webp");
    if (version === "barashi-panikadilo-history-r2") {
      for (let i = 1; i <= 8; i++) {
        const preview = await get(`albums/previews/historical-details-0${i}.jpg`, { method: "HEAD" });
        expect(preview.status).toBe(200);
        expect(preview.headers.get("content-type")).toBe("image/jpeg");
      }
    }
    if (version === "barashi-panikadilo-history-r3-2") {
      for (const [album, pages] of [["r32-joint-review", 5], ["r32-second-tier-swags", 3]] as const) {
        for (let i = 1; i <= pages; i++) {
          const preview = await get(`albums/previews/${album}-0${i}.jpg`, { method: "HEAD" });
          expect(preview.status).toBe(200);
          expect(preview.headers.get("content-type")).toBe("image/jpeg");
        }
      }
    }
    expect((await get("Сборка/Контроль геометрии.json")).status).toBe(404);
  });
  it.each(["barashi-panikadilo-99-3", "barashi-panikadilo-99-3-touch1"] as const)("serves panikadilo %s dimension maps with byte ranges and an isolated worker scope", async (version) => {
    const prefix = `/model-assets/${version}/`;
    const pdf = await projectAtlasR25Response(
      new Request(url(prefix + "albums/dimension-cards.pdf"), { headers: { Range: "bytes=0-4" } }),
      ["albums", "dimension-cards.pdf"], version
    );
    expect(pdf.status).toBe(206);
    expect(pdf.headers.get("content-type")).toBe("application/pdf");
    expect(pdf.headers.get("content-range")).toBe("bytes 0-4/21796551");
    expect(await pdf.text()).toBe("%PDF-");
    const worker = await projectAtlasR25Response(
      new Request(url(prefix + "service-worker.js"), { method: "HEAD" }), ["service-worker.js"], version
    );
    expect(worker.headers.get("service-worker-allowed")).toBe(prefix);
  });
  it("serves the first-view payload with its own gzip envelope and byte ranges", async () => {
    const response = await projectAtlasR25Response(
      new Request(url("/model-assets/barashi-r1-3-42/assets/model-start.bin"), {
        headers: { "Accept-Encoding": "gzip", Range: "bytes=0-1" }
      }),
      ["assets", "model-start.bin"],
      "barashi-r1-3-42"
    );
    expect(response.status).toBe(206);
    expect(response.headers.get("content-type")).toBe("application/octet-stream");
    expect(response.headers.get("content-encoding")).toBeNull();
    expect(new Uint8Array(await response.arrayBuffer())).toEqual(Uint8Array.of(0x1f, 0x8b));
  });
  it.each(["barashi-r1-3-38", "barashi-r1-3-41", "barashi-r1-3-42"] as const)("allows embedded GLB texture reads on %s", async (version) => {
    for (const page of ["index.html", "r1-0-1/index.html"]) {
      const href = url(`/model-assets/${version}/${page}`);
      const response = await projectAtlasR25Response(new Request(href, { method: "HEAD" }), page.split("/"), version);
      expect(response.status).toBe(200);
      const policy = response.headers.get("content-security-policy") ?? "";
      const connect = policy.split(";").map(part => part.trim()).find(part => part.startsWith("connect-src "));
      expect(connect?.split(" ").includes("blob:")).toBe(page === "index.html");
      expect(connect).toContain(href.origin + "/model-assets/" + version + "/");
    }
  });
  it.each(LEGACY_ATLAS_RELEASES)("redirects %s entry links without losing query or element hash", (release) => {
    for (const suffix of ["", "/", "/index.html"]) {
      const source = url(`/model-assets/${release}${suffix}?embed=monolith-v1#scope=BUILDING&id=ALBUM2%3A%3AVS01_BR`);
      const target = legacyAtlasDestination(source)!;
      expect(target.pathname).toBe(current + "index.html");
      expect(target.search).toBe(source.search);
      expect(target.hash).toBe(source.hash);
    }
  });
  it.each(["library.html", "catalogue.html", "drawing.html?sheet=98", "documents/REV07_L1_MU2_PASSPORT.html",
    "START_HERE.html", "albums/AS2_last_full.pdf", "assets/prototype.js", "CURRENT_RELEASE.json", "images/drawing.png"])("replaces every retired resource with the current entry: %s", (name) => {
    expect(legacyAtlasDestination(url(old + name))!.pathname).toBe(current + "index.html");
  });
  it.each(LEGACY_DOU_ATLAS_RELEASES)("redirects retired %s only to DOU200, keeping query and hash", (release) => {
    for (const suffix of ["", "/", "/index.html", "/library.html", "/catalogue.html", "/albums/2025_N252-R-GP_chast2.pdf", "/assets/atlas-status.js"]) {
      const source = url(`/model-assets/${release}${suffix}?q=roof#source`);
      const target = legacyAtlasDestination(source)!;
      expect(target.pathname).toBe(currentDou + "index.html");
      expect(target.search).toBe(source.search);
      expect(target.hash).toBe(source.hash);
    }
  });
  it("materializes atlas packs once, in the final Docker stage", async () => {
    const dockerfile = await readFile("Dockerfile", "utf8");
    const [builder, runner] = dockerfile.split("FROM node:22-alpine AS runner");
    expect(builder).toContain("RUN pnpm exec next build");
    expect(builder).not.toMatch(/RUN pnpm build|prepare-public-atlases\.mjs/);
    expect(runner).toContain("COPY --from=builder /app/src ./src");
    expect(runner).toContain("node scripts/prepare-public-atlases.mjs && node scripts/dedupe-factory-atlas-packs.mjs");
  });
  it("packages current atlases without restoring retired public routes", async () => {
    const pkg = JSON.parse(await readFile("package.json", "utf8"));
    expect(pkg.scripts.build).toBe("node scripts/prepare-public-atlases.mjs && next build");
    expect(pkg.scripts.test).toBe("node scripts/prepare-public-atlases.mjs && vitest run");
    expect((await readdir("src/app/model-assets")).sort()).toEqual(["barashi-panikadilo-99-3", "barashi-panikadilo-99-3-touch1", "barashi-panikadilo-history-20261204-decor", "barashi-panikadilo-history-r2", "barashi-panikadilo-history-r3-2", "barashi-r1-0", "barashi-r1-0-1", "barashi-r1-3-38", "barashi-r1-3-41", "barashi-r1-3-42", "dou200-r1-27", "goluboe-vodovod-r1-10", "goluboe-vodovod-r1-11", "goluboe-vodovod-r1-12", "goluboe-vodovod-r1-13", "goluboe-vodovod-r1-13-1", "goluboe-vodovod-r1-13-2", "goluboe-vodovod-r1-15", "goluboe-vodovod-r1-16", "goluboe-vodovod-r1-16-1", "goluboe-vodovod-r1-17", "goluboe-vodovod-r1-17-1", "goluboe-vodovod-r1-17-2", "goluboe-vodovod-r1-18", "goluboe-vodovod-r1-18-1", "goluboe-vodovod-r1-18-2", "goluboe-vodovod-r1-18-3", "goluboe-vodovod-r1-18-4", "goluboe-vodovod-r1-18-5", "goluboe-vodovod-r1-2-field-pilot-01", "goluboe-vodovod-r1-2-field-pilot-02", "goluboe-vodovod-r1-2-field-pilot-02-ux-01", "goluboe-vodovod-r1-2-terrain-snapshot", "goluboe-vodovod-r1-3", "goluboe-vodovod-r1-4", "goluboe-vodovod-r1-5", "goluboe-vodovod-r1-6", "goluboe-vodovod-r1-7", "goluboe-vodovod-r1-8", "goluboe-vodovod-r1-9", "kislovsky-v31", "kislovsky-v33", "kislovsky-v33-ui1", "kislovsky-v43", "kislovsky-v46", "proizvodstvenny-korpus-r1-0", "proizvodstvenny-korpus-r1-0-1", "proizvodstvenny-korpus-r1-1", "proizvodstvenny-korpus-r1-2", "proizvodstvenny-korpus-r1-3", "proizvodstvenny-korpus-r1-3-1", "proizvodstvenny-korpus-r1-4", "proizvodstvenny-korpus-r1-4-1", "stolarny-r0-3", "stolarny-r0-4", "stolarny-r0-4-1", "troitsk-r25v12-18", "troitsk-r25v12-20", "troitsk-r25v12-21", "troitsk-r25v12-22", "troitsk-r25v12-22-1", "troitsk-r25v12-22-2", "troitsk-r25v12-22-3", "troitsk-r25v12-22-4", "troitsk-r25v12-22-5", "zagoryanka-1500-r1-0"]);
    expect((await readdir("public")).includes("model-assets")).toBe(false);
  });
  it.each([
    current + "index.html", currentDou + "index.html", currentGoluboe + "index.html", "/model-assets/barashi-r1-0/index.html",
    "/model-assets/troitsk-r25v12-20/index.html",
    "/model-assets/troitsk-r25v12-21/index.html", "/model-assets/goluboe-vodovod-r1-10/index.html", "/model-assets/goluboe-vodovod-r1-11/index.html",
    "/model-assets/other-project/index.html", "/api/projects/1/model-viewer",
    "/projects", old + "service-worker.js", old + "%00.html",
    old + "a%5Cindex.html", old + "%zz.html", "/model-assets/dou200-r1-21/%00.html",
    "/model-assets/dou200-r1-21/a%5Cindex.html", "/model-assets/dou200-r1-21/%zz.html"
  ])("does not redirect the current release, private routes or unsafe paths: %s", (path) => {
    expect(legacyAtlasDestination(url(path))).toBeNull();
  });
  it("returns uncached GET/HEAD redirects, without sessions or open redirects", () => {
    for (const prefix of [old, ...LEGACY_DOU_ATLAS_RELEASES.map(release => `/model-assets/${release}/`)]) for (const method of ["GET", "HEAD"]) {
      const response = middleware(new NextRequest(url(prefix + "index.html?next=https://elsewhere.test"), { method }));
      expect(response.status).toBe(307);
      expect(response.headers.get("cache-control")).toBe("no-store");
      expect(new URL(response.headers.get("location")!).origin).toBe("https://pgs.local");
      expect(response.headers.has("set-cookie")).toBe(false);
    }
    for (const prefix of [old, ...LEGACY_DOU_ATLAS_RELEASES.map(release => `/model-assets/${release}/`)]) {
      const response = middleware(new NextRequest(url(prefix + "index.html"), { method: "POST" }));
      expect(response.headers.get("x-middleware-next")).toBe("1");
    }
  });
  it.each(LEGACY_GOLUBOE_ATLAS_RELEASES)("retires %s resources and worker only into Goluboe", async (release) => {
    const prefix = `/model-assets/${release}/`;
    for (const name of ["", "index.html", "library.html", "albums/old.pdf", "CURRENT_RELEASE.json"]) {
      const source = url(prefix + name + "?pdExc=kv1#scope=BUILDING&id=NET-ROUTE");
      const target = legacyAtlasDestination(source)!;
      expect(target.pathname).toBe(currentGoluboe + "index.html");
      expect(target.search).toBe(source.search);
      expect(target.hash).toBe(source.hash);
      for (const method of ["GET", "HEAD"]) {
        const response = middleware(new NextRequest(source, { method }));
        expect(response.status).toBe(307);
        expect(response.headers.get("cache-control")).toBe("no-store");
        expect(response.headers.has("set-cookie")).toBe(false);
      }
    }
    const listeners: Record<string, (event: { waitUntil(p: Promise<unknown>): void }) => void> = {};
    const own = { url: url(prefix + "index.html?pdExc=up1#source").href, navigate: vi.fn() };
    const others = [current, currentDou, currentGoluboe, "/model-assets/zagoryanka-1500-r1-0/", "/projects/"].map(path => ({ url: url(path + "index.html").href, navigate: vi.fn() }));
    const unregister = vi.fn();
    runInNewContext(legacyAtlasWorker(url(prefix + "service-worker.js"))!, {
      URL, Response, self: { location: url(prefix), skipWaiting() {}, registration: { unregister },
        clients: { claim() {}, matchAll: async () => [own, ...others] },
        addEventListener: (name: string, fn: typeof listeners[string]) => { listeners[name] = fn; } }
    });
    let pending: Promise<unknown> = Promise.resolve();
    listeners.activate({ waitUntil(p) { pending = p; } }); await pending;
    expect(own.navigate).toHaveBeenCalledWith(url(currentGoluboe + "index.html?pdExc=up1#source").href);
    for (const other of others) expect(other.navigate).not.toHaveBeenCalled();
    expect(unregister).toHaveBeenCalledOnce();
    const worker = middleware(new NextRequest(url(prefix + "service-worker.js")));
    expect(worker.status).toBe(200);
    expect(worker.headers.get("cache-control")).toBe("no-store");
  });
  it("retires only the requested legacy worker and migrates its pages, not other clients", async () => {
    const listeners: Record<string, (event: { waitUntil: (p: Promise<unknown>) => void }) => void> = {};
    const own = { url: url(old + "catalogue.html?q=roof#item").href, navigate: vi.fn() };
    const other = { url: url("/projects").href, navigate: vi.fn() };
    const active = { url: url(current + "index.html").href, navigate: vi.fn() };
    const unregister = vi.fn();
    const claim = vi.fn();
    const skipWaiting = vi.fn();
    runInNewContext(legacyAtlasWorker(url(old + "service-worker.js"))!, {
      URL, Response, self: { location: url(old), skipWaiting, registration: { unregister },
        clients: { claim, matchAll: async () => [own, other, active] },
        addEventListener: (name: string, fn: typeof listeners[string]) => { listeners[name] = fn; } }
    });
    let pending: Promise<unknown> = Promise.resolve();
    const event = { waitUntil: (p: Promise<unknown>) => { pending = p; } };
    listeners.install(event); await pending;
    listeners.activate(event); await pending;
    expect(skipWaiting).toHaveBeenCalledOnce();
    expect(claim).toHaveBeenCalledOnce();
    expect(own.navigate).toHaveBeenCalledWith(url(current + "index.html?q=roof#item").href);
    expect(other.navigate).not.toHaveBeenCalled();
    expect(active.navigate).not.toHaveBeenCalled();
    expect(unregister).toHaveBeenCalledOnce();
    expect(legacyAtlasWorker(url(current + "service-worker.js"))).toBeNull();
    const response = middleware(new NextRequest(url(old + "service-worker.js")));
    expect(response.headers.get("cache-control")).toBe("no-store");
    expect(response.headers.get("content-type")).toContain("javascript");
  });
  it.each(LEGACY_DOU_ATLAS_RELEASES)("retires %s worker without moving Troitsk or other DOU clients", async (release) => {
    const retired = `/model-assets/${release}/`;
    const listeners: Record<string, (event: { waitUntil(p: Promise<unknown>): void }) => void> = {};
    const own = { url: url(retired + "library.html?q=roof#source").href, navigate: vi.fn() };
    const others = [current, currentDou, "/projects/", ...LEGACY_DOU_ATLAS_RELEASES.filter(name => name !== release).map(name => `/model-assets/${name}/`)].map((prefix) => ({ url: url(prefix + "index.html").href, navigate: vi.fn() }));
    const unregister = vi.fn();
    runInNewContext(legacyAtlasWorker(url(retired + "service-worker.js"))!, {
      URL, Response, self: { location: url(retired), skipWaiting() {}, registration: { unregister },
        clients: { claim() {}, matchAll: async () => [own, ...others] },
        addEventListener: (name: string, fn: typeof listeners[string]) => { listeners[name] = fn; } }
    });
    let pending: Promise<unknown> = Promise.resolve();
    listeners.activate({ waitUntil(p) { pending = p; } }); await pending;
    expect(own.navigate).toHaveBeenCalledWith(url(currentDou + "index.html?q=roof#source").href);
    for (const other of others) expect(other.navigate).not.toHaveBeenCalled();
    expect(unregister).toHaveBeenCalledOnce();
    const response = middleware(new NextRequest(url(retired + "service-worker.js")));
    expect(response.status).toBe(200);
    expect(response.headers.get("cache-control")).toBe("no-store");
    expect(response.headers.has("set-cookie")).toBe(false);
  });
});
