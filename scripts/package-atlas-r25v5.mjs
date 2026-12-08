import { createHash } from "node:crypto";
import { readFile, writeFile, mkdir, lstat, open } from "node:fs/promises";
import path from "node:path";
import { gzipSync } from "node:zlib";
import { atlasRelease } from "./atlas-releases.mjs";

const source = process.argv[2];
if (!source) throw new Error("Provide the verified Atlas release directory");
const release = atlasRelease(process.argv[3]);
const { root } = release;
const sha = (data) => createHash("sha256").update(data).digest("hex");
const manifestBytes = await readFile(path.join(source, "MANIFEST.json"));
const manifestSha = sha(manifestBytes);
if (release.manifestSha256 && manifestSha !== release.manifestSha256) throw new Error("Atlas manifest integrity mismatch");
const manifest = JSON.parse(manifestBytes);
if (manifest.release !== release.release || manifest.files.length !== release.files - 1) throw new Error("Wrong release");
const mime = { html: "text/html; charset=utf-8", js: "text/javascript; charset=utf-8", mjs: "text/javascript; charset=utf-8", css: "text/css; charset=utf-8", json: "application/json", svg: "image/svg+xml", png: "image/png", jpg: "image/jpeg", pdf: "application/pdf", glb: "model/gltf-binary", xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" };
const panikadilo = release.version === "barashi-panikadilo-99-3" || release.version === "barashi-panikadilo-99-3-touch1" ||
  release.version === "barashi-panikadilo-history-20261204-decor" || release.version === "barashi-panikadilo-history-r2" ||
  release.version === "barashi-panikadilo-history-r3-2";
const barashi = panikadilo || release.version === "barashi-r1-0" || release.version === "barashi-r1-0-1" || release.version === "barashi-r1-3-38" || release.version === "barashi-r1-3-41" || release.version === "barashi-r1-3-42";
const kislovsky = ["kislovsky-v31", "kislovsky-v33", "kislovsky-v33-ui1", "kislovsky-v43", "kislovsky-v46"].includes(release.version);
const barashiMime = {
  html: mime.html, js: mime.js, css: mime.css, json: mime.json,
  png: mime.png, jpg: mime.jpg, jpeg: "image/jpeg",
  pdf: mime.pdf, glb: mime.glb, woff2: "font/woff2",
  csv: "text/csv; charset=utf-8"
};
await mkdir(root, { recursive: true });
const files = {}, blobs = new Map(), packs = {};
let part = 0, offset = 0, handle, packHash;
async function closePack() {
  if (!handle) return;
  await handle.close();
  packs[`part-${part}.bin`] = { bytes: offset, sha256: packHash.digest("hex") };
}
const sourceFiles = manifest.files.map(file => ({ ...file, bytes: release.version === "v8" ? file.size : file.bytes }));
for (const file of [...sourceFiles, { path: "MANIFEST.json", bytes: manifestBytes.length, sha256: manifestSha }]) {
  if (path.isAbsolute(file.path) || file.path.split("/").some(p => !p || p === ".." || p === ".") || file.path.includes("\\")) throw new Error("Unsafe path");
  const extension = path.extname(file.path).slice(1);
  const types = barashi ? barashiMime : mime;
  const suffix = barashi ? extension.toLowerCase() : extension;
  const modelStart = release.version === "barashi-r1-3-42" && file.path === "assets/model-start.bin";
  const license = (panikadilo || kislovsky) && (file.path === "assets/icons/LICENSE" || /^assets\/fonts\/OFL-[A-Za-z]+\.txt$/.test(file.path));
  const contentType = modelStart ? "application/octet-stream"
    : kislovsky && extension === "woff2" ? "font/woff2"
    : kislovsky && extension === "tsv" ? "text/tab-separated-values; charset=utf-8"
    : panikadilo && suffix === "webp" ? "image/webp"
    : panikadilo && suffix === "svg" ? mime.svg
    : license ? "text/plain; charset=utf-8"
    : Object.hasOwn(types, suffix) ? types[suffix] : undefined;
  if (barashi && !contentType) throw new Error(`Unsupported Barashi runtime file: ${file.path}`);
  if (kislovsky && !contentType) throw new Error(`Unsupported Kislovsky runtime file: ${file.path}`);
  const filename = path.join(source, file.path);
  if (!(await lstat(filename)).isFile()) throw new Error("Non-file payload");
  const data = await readFile(filename);
  if (data.length !== file.bytes || sha(data) !== file.sha256) throw new Error(`Invalid payload: ${file.path}`);
  let blob = blobs.get(file.sha256);
  if (!blob) {
    // Deduplicate identical payloads; keep every original URL and every source byte.
    const gzip = modelStart || /\.(pdf|glb)$/i.test(file.path) ? null : gzipSync(data, { level: 9 });
    const compress = gzip !== null && gzip.length < data.length * 0.95;
    const stored = compress ? gzip : data;
    if (!handle || (offset && offset + stored.length > 32 * 1024 * 1024)) {
      await closePack();
      part++; offset = 0;
      handle = await open(path.join(root, `part-${part}.bin`), "w");
      packHash = createHash("sha256");
    }
    await handle.write(stored, 0, stored.length, offset);
    packHash.update(stored);
    blob = { pack: `part-${part}.bin`, offset, storedBytes: stored.length, compressed: compress };
    offset += stored.length;
    blobs.set(file.sha256, blob);
  }
  files[file.path] = { ...blob, bytes: data.length, sha256: file.sha256, contentType: contentType ?? "application/octet-stream" };
}
await closePack();
await writeFile(path.join(root, "index.json"), JSON.stringify({ release: manifest.release, archiveSha256: release.sha256, sourceManifestSha256: manifestSha, packs, files }));
console.log(JSON.stringify({ release: manifest.release, files: Object.keys(files).length, unique: blobs.size, packs: part, storedBytes: Object.values(packs).reduce((n, p) => n + p.bytes, 0) }));
