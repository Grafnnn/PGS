import { open, readFile } from "node:fs/promises";
import path from "node:path";
import { Readable } from "node:stream";
import { createGunzip } from "node:zlib";
import { acceptsProjectModelGzip } from "@/lib/project-model-embed";

export const ATLAS_R25_PREFIX = "/model-assets/troitsk-r25v12-18/";
type AtlasVersion = "v12-18" | "v12-20" | "v12-21" | "v12-22" | "v12-22-1" | "v12-22-2" | "v12-22-3" | "v12-22-4" | "v12-22-5" | "dou200-r1-27" | "zagoryanka-1500-r1-0" | "goluboe-vodovod-r1-2-terrain-snapshot" | "goluboe-vodovod-r1-2-field-pilot-01" | "goluboe-vodovod-r1-2-field-pilot-02" | "goluboe-vodovod-r1-2-field-pilot-02-ux-01" | "goluboe-vodovod-r1-3" | "goluboe-vodovod-r1-4" | "goluboe-vodovod-r1-5" | "goluboe-vodovod-r1-6" | "goluboe-vodovod-r1-7" | "goluboe-vodovod-r1-8" | "goluboe-vodovod-r1-9" | "goluboe-vodovod-r1-10" | "goluboe-vodovod-r1-11" | "goluboe-vodovod-r1-12" | "goluboe-vodovod-r1-13" | "goluboe-vodovod-r1-13-1" | "goluboe-vodovod-r1-13-2" | "goluboe-vodovod-r1-15" | "goluboe-vodovod-r1-16" | "goluboe-vodovod-r1-16-1" | "goluboe-vodovod-r1-17" | "goluboe-vodovod-r1-17-1" | "goluboe-vodovod-r1-17-2" | "goluboe-vodovod-r1-18" | "goluboe-vodovod-r1-18-1" | "goluboe-vodovod-r1-18-2" | "goluboe-vodovod-r1-18-3" | "goluboe-vodovod-r1-18-4" | "goluboe-vodovod-r1-18-5" | "stolarny-r0-3" | "stolarny-r0-4" | "stolarny-r0-4-1" | "proizvodstvenny-korpus-r1-0" | "proizvodstvenny-korpus-r1-0-1" | "proizvodstvenny-korpus-r1-1" | "proizvodstvenny-korpus-r1-2" | "proizvodstvenny-korpus-r1-3" | "proizvodstvenny-korpus-r1-3-1" | "proizvodstvenny-korpus-r1-4" | "proizvodstvenny-korpus-r1-4-1" | "barashi-r1-0" | "barashi-r1-0-1" | "barashi-r1-3-38" | "barashi-r1-3-41" | "barashi-r1-3-42" | "barashi-panikadilo-99-3" | "barashi-panikadilo-99-3-touch1" | "barashi-panikadilo-history-20261204-decor" | "barashi-panikadilo-history-r2" | "barashi-panikadilo-history-r3-2" | "kislovsky-v31" | "kislovsky-v33" | "kislovsky-v33-ui1" | "kislovsky-v43" | "kislovsky-v46";
const atlasDirectories: Record<AtlasVersion, string> = {
  "v12-18": "troitsk-r25v12-18",
  "v12-20": "troitsk-r25v12-20",
  "v12-21": "troitsk-r25v12-21",
  "v12-22": "troitsk-r25v12-22",
  "v12-22-1": "troitsk-r25v12-22-1",
  "v12-22-2": "troitsk-r25v12-22-2",
  "v12-22-3": "troitsk-r25v12-22-3",
  "v12-22-4": "troitsk-r25v12-22-4",
  "v12-22-5": "troitsk-r25v12-22-5",
  "dou200-r1-27": "dou200-r1-27",
  "zagoryanka-1500-r1-0": "zagoryanka-1500-r1-0",
  "goluboe-vodovod-r1-2-terrain-snapshot": "goluboe-vodovod-r1-2-terrain-snapshot",
  "goluboe-vodovod-r1-2-field-pilot-01": "goluboe-vodovod-r1-2-field-pilot-01",
  "goluboe-vodovod-r1-2-field-pilot-02": "goluboe-vodovod-r1-2-field-pilot-02",
  "goluboe-vodovod-r1-2-field-pilot-02-ux-01": "goluboe-vodovod-r1-2-field-pilot-02-ux-01",
  "goluboe-vodovod-r1-3": "goluboe-vodovod-r1-3",
  "goluboe-vodovod-r1-4": "goluboe-vodovod-r1-4",
  "goluboe-vodovod-r1-5": "goluboe-vodovod-r1-5",
  "goluboe-vodovod-r1-6": "goluboe-vodovod-r1-6",
  "goluboe-vodovod-r1-7": "goluboe-vodovod-r1-7",
  "goluboe-vodovod-r1-8": "goluboe-vodovod-r1-8",
  "goluboe-vodovod-r1-9": "goluboe-vodovod-r1-9",
  "goluboe-vodovod-r1-10": "goluboe-vodovod-r1-10",
  "goluboe-vodovod-r1-11": "goluboe-vodovod-r1-11",
  "goluboe-vodovod-r1-12": "goluboe-vodovod-r1-12",
  "goluboe-vodovod-r1-13": "goluboe-vodovod-r1-13",
  "goluboe-vodovod-r1-13-1": "goluboe-vodovod-r1-13-1",
  "goluboe-vodovod-r1-13-2": "goluboe-vodovod-r1-13-2",
  "goluboe-vodovod-r1-15": "goluboe-vodovod-r1-15",
  "goluboe-vodovod-r1-16": "goluboe-vodovod-r1-16",
  "goluboe-vodovod-r1-16-1": "goluboe-vodovod-r1-16-1",
  "goluboe-vodovod-r1-17": "goluboe-vodovod-r1-17",
  "goluboe-vodovod-r1-17-1": "goluboe-vodovod-r1-17-1",
  "goluboe-vodovod-r1-17-2": "goluboe-vodovod-r1-17-2",
  "goluboe-vodovod-r1-18": "goluboe-vodovod-r1-18",
  "goluboe-vodovod-r1-18-1": "goluboe-vodovod-r1-18-1",
  "goluboe-vodovod-r1-18-2": "goluboe-vodovod-r1-18-2",
  "goluboe-vodovod-r1-18-3": "goluboe-vodovod-r1-18-3",
  "goluboe-vodovod-r1-18-4": "goluboe-vodovod-r1-18-4",
  "goluboe-vodovod-r1-18-5": "goluboe-vodovod-r1-18-5",
  "stolarny-r0-3": "stolarny-r0-3",
  "stolarny-r0-4": "stolarny-r0-4",
  "stolarny-r0-4-1": "stolarny-r0-4-1",
  "proizvodstvenny-korpus-r1-0": "proizvodstvenny-korpus-r1-0",
  "proizvodstvenny-korpus-r1-0-1": "proizvodstvenny-korpus-r1-0-1",
  "proizvodstvenny-korpus-r1-1": "proizvodstvenny-korpus-r1-1",
  "proizvodstvenny-korpus-r1-2": "proizvodstvenny-korpus-r1-2",
  "proizvodstvenny-korpus-r1-3": "proizvodstvenny-korpus-r1-3",
  "proizvodstvenny-korpus-r1-3-1": "proizvodstvenny-korpus-r1-3-1",
  "proizvodstvenny-korpus-r1-4": "proizvodstvenny-korpus-r1-4",
  "proizvodstvenny-korpus-r1-4-1": "proizvodstvenny-korpus-r1-4-1",
  "barashi-r1-0": "barashi-r1-0",
  "barashi-r1-0-1": "barashi-r1-0-1",
  "barashi-r1-3-38": "barashi-r1-3-38",
  "barashi-r1-3-41": "barashi-r1-3-41",
  "barashi-r1-3-42": "barashi-r1-3-42",
  "barashi-panikadilo-99-3": "barashi-panikadilo-99-3",
  "barashi-panikadilo-99-3-touch1": "barashi-panikadilo-99-3-touch1",
  "barashi-panikadilo-history-20261204-decor": "barashi-panikadilo-history-20261204-decor",
  "barashi-panikadilo-history-r2": "barashi-panikadilo-history-r2",
  "barashi-panikadilo-history-r3-2": "barashi-panikadilo-history-r3-2",
  "kislovsky-v31": "kislovsky-v31",
  "kislovsky-v33": "kislovsky-v33",
  "kislovsky-v33-ui1": "kislovsky-v33-ui1",
  "kislovsky-v43": "kislovsky-v43",
  "kislovsky-v46": "kislovsky-v46"
};
type Asset = { pack: string; offset: number; storedBytes: number; bytes: number; compressed: boolean; sha256: string; contentType: string };
const indexes = new Map<AtlasVersion, Promise<{ files: Record<string, Asset> }>>();
function loadIndex(version: AtlasVersion, root: string) {
  // Load the index only, not the 600MB release, and keep it out of the JS build bundle.
  if (!indexes.has(version)) indexes.set(version, readFile(path.join(root, "index.json"), "utf8").then(JSON.parse).catch((error) => {
    indexes.delete(version);
    throw error;
  }));
  return indexes.get(version)!;
}

export async function projectAtlasR25Response(request: Request, segments: string[], version: AtlasVersion = "v12-18",
  options: { urlPrefix?: string; private?: boolean } = {}) {
  const directory = atlasDirectories[version];
  if (!directory) return new Response("Not found", { status: 404 });
  const prefix = options.urlPrefix ?? `/model-assets/${directory}/`;
  const root = path.join(process.cwd(), `src/assets/project-models/${directory}`);
  if (segments.some(s => !s || s === "." || s === ".." || /[\\/\x00-\x1f]/.test(s))) return new Response("Not found", { status: 404 });
  const name = segments.join("/");
  try {
    const { files } = await loadIndex(version, root);
    if (!Object.hasOwn(files, name)) return new Response("Not found", { status: 404 });
    const asset = files[name];
    const rendersBarashiGLB = version === "barashi-r1-3-38" || version === "barashi-r1-3-41" || version === "barashi-r1-3-42";
    const localFonts = rendersBarashiGLB || version === "barashi-r1-0-1" || version === "barashi-r1-0" || version === "proizvodstvenny-korpus-r1-4-1" || version === "proizvodstvenny-korpus-r1-4" || version === "proizvodstvenny-korpus-r1-3-1" || version === "proizvodstvenny-korpus-r1-3" || version === "proizvodstvenny-korpus-r1-2" || version === "proizvodstvenny-korpus-r1-1" || version === "proizvodstvenny-korpus-r1-0-1" || version === "proizvodstvenny-korpus-r1-0" || version === "v12-20" || version === "v12-21" || version === "v12-22" || version === "v12-22-1" || version === "v12-22-2" || version === "v12-22-3" || version === "v12-22-4" || version === "v12-22-5" || version === "goluboe-vodovod-r1-2-terrain-snapshot" || version === "goluboe-vodovod-r1-2-field-pilot-01" || version === "goluboe-vodovod-r1-2-field-pilot-02" || version === "goluboe-vodovod-r1-2-field-pilot-02-ux-01" || version === "goluboe-vodovod-r1-3" || version === "goluboe-vodovod-r1-4" || version === "goluboe-vodovod-r1-5" || version === "goluboe-vodovod-r1-6" || version === "goluboe-vodovod-r1-7" || version === "goluboe-vodovod-r1-8" || version === "goluboe-vodovod-r1-9" || version === "goluboe-vodovod-r1-10" || version === "goluboe-vodovod-r1-11" || version === "goluboe-vodovod-r1-12" || version === "goluboe-vodovod-r1-13" || version === "goluboe-vodovod-r1-13-1" || version === "goluboe-vodovod-r1-13-2" || version === "goluboe-vodovod-r1-15" || version === "goluboe-vodovod-r1-16" || version === "goluboe-vodovod-r1-16-1" || version === "goluboe-vodovod-r1-17" || version === "goluboe-vodovod-r1-17-1" || version === "goluboe-vodovod-r1-17-2" || version === "goluboe-vodovod-r1-18" || version === "goluboe-vodovod-r1-18-1" || version === "goluboe-vodovod-r1-18-2" || version === "goluboe-vodovod-r1-18-3" || version === "goluboe-vodovod-r1-18-4" || version === "goluboe-vodovod-r1-18-5" || version === "stolarny-r0-3" || version === "stolarny-r0-4" || version === "stolarny-r0-4-1";
    const headers = new Headers({
      "Content-Type": localFonts && name.startsWith("assets/fonts/") && name.endsWith(".woff2") ? "font/woff2" : asset.contentType,
      "Cache-Control": options.private ? "private, no-store" : name === "service-worker.js" || name.endsWith(".html") ? "public, no-cache" : "public, max-age=31536000, immutable",
      "ETag": `"${asset.sha256}"`, "Vary": "Accept-Encoding",
      "Referrer-Policy": "no-referrer",
      "X-Content-Type-Options": "nosniff", "X-Robots-Tag": "noindex, nofollow"
    });
    if (!options.private) headers.set("Access-Control-Allow-Origin", "*");
    const locations = [...new Set([new URL(request.url).origin, "https://pgs-frankfurt.onrender.com"])].map(host => host + prefix).join(" ");
    if (name.endsWith(".html") || name === "service-worker.js") {
      const panikadilo = version === "barashi-panikadilo-99-3" || version === "barashi-panikadilo-99-3-touch1" ||
        version === "barashi-panikadilo-history-20261204-decor" || version === "barashi-panikadilo-history-r2" ||
        version === "barashi-panikadilo-history-r3-2";
      const kislovsky = version === "kislovsky-v31" || version === "kislovsky-v33" || version === "kislovsky-v33-ui1" || version === "kislovsky-v43" || version === "kislovsky-v46";
      const fontPolicy = localFonts || panikadilo || kislovsky ? ` font-src ${locations};` : "";
      // Three.js reads textures embedded in the Barashi GLB through temporary object URLs.
      const connectSources = rendersBarashiGLB && name === "index.html" ? `blob: ${locations}` : locations;
      headers.set("Content-Security-Policy", `default-src 'none'; script-src 'unsafe-inline' ${locations}; style-src 'unsafe-inline' ${locations}; img-src data: blob: ${locations};${fontPolicy} worker-src blob: ${locations}; connect-src ${connectSources}; frame-src blob: ${locations}; object-src 'none'; base-uri 'none'; form-action 'none'; frame-ancestors 'self'`);
      headers.set("X-Frame-Options", "SAMEORIGIN");
    }
    if (name === "service-worker.js") headers.set("Service-Worker-Allowed", prefix);
    if (name.endsWith(".svg")) headers.set("Content-Security-Policy", "default-src 'none'; style-src 'unsafe-inline'; sandbox");
    if (request.headers.get("if-none-match") === headers.get("etag")) return new Response(null, { status: 304, headers });
    let start = 0, end = asset.storedBytes - 1, status = 200;
    const range = request.headers.get("range");
    if (!asset.compressed) {
      headers.set("Accept-Ranges", "bytes");
      if (range && (!request.headers.has("if-range") || request.headers.get("if-range") === headers.get("etag"))) {
        const match = /^bytes=(\d*)-(\d*)$/.exec(range);
        start = match?.[1] ? Number(match[1]) : Math.max(0, asset.bytes - Number(match?.[2]));
        end = match?.[1] && match[2] ? Math.min(Number(match[2]), asset.bytes - 1) : asset.bytes - 1;
        if (!match || (!match[1] && !match[2]) || !Number.isSafeInteger(start) || !Number.isSafeInteger(end) || start > end || start >= asset.bytes) {
          headers.set("Content-Range", `bytes */${asset.bytes}`);
          return new Response(null, { status: 416, headers });
        }
        status = 206;
        headers.set("Content-Range", `bytes ${start}-${end}/${asset.bytes}`);
      }
    }
    const encoded = asset.compressed && acceptsProjectModelGzip(request.headers.get("accept-encoding"));
    if (encoded) headers.set("Content-Encoding", "gzip");
    headers.set("Content-Length", String(asset.compressed && !encoded ? asset.bytes : Math.max(0, end - start + 1)));
    if (request.method === "HEAD" || !asset.storedBytes) return new Response(null, { status, headers });
    const file = await open(path.join(root, asset.pack), "r");
    const input = file.createReadStream({ start: asset.offset + start, end: asset.offset + end, autoClose: true });
    let body: Readable = input;
    if (asset.compressed && !encoded) {
      const unzip = createGunzip();
      input.on("error", error => unzip.destroy(error));
      unzip.on("close", () => input.destroy());
      body = input.pipe(unzip);
    }
    return new Response(Readable.toWeb(body) as ReadableStream<Uint8Array>, { status, headers });
  } catch {
    return new Response("Atlas temporarily unavailable", { status: 503, headers: { "Cache-Control": "no-store" } });
  }
}
