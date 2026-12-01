import { createHash, randomUUID } from "node:crypto";
import { createReadStream } from "node:fs";
import { link, lstat, readFile, rename, unlink } from "node:fs/promises";
import path from "node:path";

const root = process.argv[2] ?? "src/assets/project-models";
const families = [
  { label: "Factory", prefix: "proizvodstvenny-korpus", versions: ["r1-0", "r1-0-1", "r1-1", "r1-2", "r1-3", "r1-3-1", "r1-4", "r1-4-1"] },
  { label: "Barashi", prefix: "barashi", versions: ["r1-0", "r1-0-1", "r1-3-38"] }
];
const requested = process.argv[3];
if (requested && !families.some(family => family.prefix === requested)) throw new Error("Unknown Atlas family");

for (const family of families) {
  if (requested && requested !== family.prefix) continue;
  const canonical = new Map();
  let savedBytes = 0;
  let sharedParts = 0;
  for (const version of family.versions) {
    const release = path.join(root, `${family.prefix}-${version}`);
    if (!(await lstat(release)).isDirectory()) throw new Error(`Not a release directory: ${release}`);
    const index = JSON.parse(await readFile(path.join(release, "index.json"), "utf8"));
    for (const [name, { bytes, sha256 }] of Object.entries(index.packs)) {
      if (!/^part-[1-9]\d*\.bin$/.test(name)) throw new Error(`Invalid part path: ${name}`);
      const filename = path.join(release, name);
      const stat = await lstat(filename);
      if (!stat.isFile() || stat.size !== bytes) throw new Error(`Invalid part size/type: ${filename}`);
      const hash = createHash("sha256");
      for await (const chunk of createReadStream(filename)) hash.update(chunk);
      if (hash.digest("hex") !== sha256) throw new Error(`Atlas part integrity mismatch: ${filename}`);

      const key = `${sha256}:${bytes}:${stat.mode}:${stat.uid}:${stat.gid}`;
      const existing = canonical.get(key);
      if (!existing) {
        canonical.set(key, { filename, stat });
        continue;
      }
      sharedParts++;
      savedBytes += bytes;
      if (stat.dev === existing.stat.dev && stat.ino === existing.stat.ino) continue;
      const temp = `${filename}.${randomUUID()}.link`;
      await link(existing.filename, temp);
      try {
        await rename(temp, filename);
      } catch (error) {
        await unlink(temp);
        throw error;
      }
    }
  }
  console.log(`${family.label} Atlas shares ${sharedParts} parts (${savedBytes} bytes)`);
}
