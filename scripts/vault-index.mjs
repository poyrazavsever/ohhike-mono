import { readFile, writeFile } from "node:fs/promises";
import { buildMapContent, mapPath, readVaultNotes } from "./vault-lib.mjs";

const mode = process.argv[2] ?? "--check";
const notes = await readVaultNotes({ includeMap: false });
const expected = buildMapContent(notes);

if (mode === "--write") {
  await writeFile(mapPath, expected, "utf8");
  console.log(`Harita güncellendi: ${notes.length} not indekslendi.`);
  process.exit(0);
}

if (mode !== "--check") {
  console.error("Kullanım: node scripts/vault-index.mjs --write|--check");
  process.exit(2);
}

let current = "";
try {
  current = await readFile(mapPath, "utf8");
} catch {
  // A missing map is reported as stale below.
}

if (current !== expected) {
  console.error("Harita.md güncel değil. `pnpm vault:index` çalıştırın.");
  process.exit(1);
}

console.log(`Harita güncel: ${notes.length} not indeksli.`);
