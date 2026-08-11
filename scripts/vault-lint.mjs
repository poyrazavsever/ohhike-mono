import { basename, dirname, posix } from "node:path";
import {
  allowedStatuses,
  allowedTypes,
  readVaultNotes,
  requiredFields,
} from "./vault-lib.mjs";

const notes = await readVaultNotes();
const errors = [];
const ids = new Map();
const paths = new Set(notes.map((note) => note.relativePath));
const pathsWithoutExtension = new Set(
  notes.map((note) => note.relativePath.replace(/\.md$/, "")),
);
const notesByStem = new Map();

for (const note of notes) {
  const stem = basename(note.relativePath, ".md");
  const matches = notesByStem.get(stem) ?? [];
  matches.push(note.relativePath);
  notesByStem.set(stem, matches);
}

function report(note, message) {
  errors.push(`${note.relativePath}: ${message}`);
}

function linkExists(note, rawTarget) {
  const target = rawTarget.split("|")[0].split("#")[0].trim();
  if (!target || /^(https?:|mailto:)/.test(target)) return true;

  const normalized = target.replace(/\\/g, "/").replace(/\.md$/, "");
  if (pathsWithoutExtension.has(normalized) || paths.has(`${normalized}.md`)) {
    return true;
  }

  const relativeTarget = posix.normalize(
    posix.join(posix.dirname(note.relativePath), normalized),
  );
  if (
    pathsWithoutExtension.has(relativeTarget) ||
    paths.has(`${relativeTarget}.md`)
  ) {
    return true;
  }

  if (!normalized.includes("/")) {
    return (notesByStem.get(normalized) ?? []).length === 1;
  }

  return false;
}

for (const note of notes) {
  if (!note.hasFrontmatter) {
    report(note, "YAML frontmatter eksik veya kapanmamış.");
    continue;
  }

  for (const field of requiredFields) {
    if (!note.data[field]) report(note, `Zorunlu alan eksik: ${field}`);
  }

  if (note.data.tip && !allowedTypes.has(note.data.tip)) {
    report(note, `Geçersiz tip: ${note.data.tip}`);
  }
  if (note.data.durum && !allowedStatuses.has(note.data.durum)) {
    report(note, `Geçersiz durum: ${note.data.durum}`);
  }
  if (
    note.data.guncellenme &&
    !/^\d{4}-\d{2}-\d{2}$/.test(note.data.guncellenme)
  ) {
    report(note, "guncellenme alanı YYYY-MM-DD biçiminde olmalı.");
  }

  if (note.data.id) {
    const previous = ids.get(note.data.id);
    if (previous) {
      report(note, `Tekrarlanan id '${note.data.id}', ilk kullanım: ${previous}`);
    } else {
      ids.set(note.data.id, note.relativePath);
    }
  }

  for (const match of note.body.matchAll(/\[\[([^\]]+)\]\]/g)) {
    if (!linkExists(note, match[1])) {
      report(note, `Kırık Obsidian bağlantısı: [[${match[1]}]]`);
    }
  }
}

const requiredLiveNotes = [
  "40 Durum/Genel Durum.md",
  "40 Durum/Landing Durumu.md",
  "40 Durum/Web App Durumu.md",
  "40 Durum/Mobile Durumu.md",
  "40 Durum/Backend Durumu.md",
];

for (const requiredPath of requiredLiveNotes) {
  if (!paths.has(requiredPath)) {
    errors.push(`Vault: zorunlu canlı durum notu eksik: ${requiredPath}`);
  }
}

if (errors.length > 0) {
  console.error(`Vault lint başarısız (${errors.length} hata):`);
  for (const error of errors) console.error(`- ${error}`);
  process.exit(1);
}

console.log(`Vault lint başarılı: ${notes.length} not, ${ids.size} benzersiz kimlik.`);
