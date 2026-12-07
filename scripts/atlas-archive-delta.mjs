import { createHash } from "node:crypto";
import { copyFile, mkdir, readFile, readdir, writeFile } from "node:fs/promises";
import path from "node:path";

const MANIFEST = "MANIFEST.json";

async function readManifest(root, sha, release) {
  const bytes = await readFile(path.join(root, MANIFEST));
  if (createHash("sha256").update(bytes).digest("hex") !== sha) {
    throw new Error("Atlas archive delta manifest integrity mismatch: " + release);
  }
  const manifest = JSON.parse(bytes);
  if (manifest.release !== release || !Array.isArray(manifest.files)) throw new Error("Invalid Atlas archive delta manifest");
  const entries = new Map();
  for (const row of manifest.files) {
    const name = row.path;
    if (typeof name !== "string" || name === MANIFEST || name.includes("\\") ||
        name.split("/").some(part => !part || part === "." || part === "..") || entries.has(name)) {
      throw new Error("Invalid Atlas archive delta path: " + name);
    }
    entries.set(name, row);
  }
  return { bytes, entries };
}

async function files(root, prefix = "") {
  const result = [];
  for (const entry of await readdir(path.join(root, prefix), { withFileTypes: true })) {
    const relative = prefix ? prefix + "/" + entry.name : entry.name;
    if (entry.isDirectory()) result.push(...await files(root, relative));
    else if (entry.isFile()) result.push(relative.normalize("NFC"));
    else throw new Error("Invalid Atlas archive delta leaf: " + relative);
  }
  return result;
}

export async function applyAtlasArchiveDelta(source, delta, base, next) {
  const old = await readManifest(source, base.manifestSha256, base.release);
  const target = await readManifest(delta, next.manifestSha256, next.release);
  if (target.entries.size + 1 !== next.files) throw new Error("Invalid Atlas archive delta file count");

  // Only added or replaced leaves may be transported; inherited files stay under the new scope.
  for (const name of old.entries.keys()) {
    if (!target.entries.has(name)) throw new Error("Atlas archive delta cannot remove a baseline file: " + name);
  }
  const expected = new Set([MANIFEST]);
  for (const [name, entry] of target.entries) {
    const prior = old.entries.get(name);
    if (entry.sha256 !== prior?.sha256 || entry.bytes !== prior?.bytes) expected.add(name);
  }
  const actual = await files(delta);
  for (const name of actual) {
    if (!expected.delete(name)) throw new Error("Unexpected Atlas archive delta leaf: " + name);
  }
  if (expected.size) throw new Error("Missing Atlas archive delta leaf: " + expected.values().next().value);

  for (const name of actual) {
    if (name === MANIFEST) continue;
    const output = path.join(source, name);
    await mkdir(path.dirname(output), { recursive: true });
    await copyFile(path.join(delta, name), output);
  }
  await writeFile(path.join(source, MANIFEST), target.bytes);
}
