import { readdir, readFile } from "node:fs/promises";
import { dirname, join, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const scriptDirectory = dirname(fileURLToPath(import.meta.url));

export const projectRoot = resolve(scriptDirectory, "..");
export const vaultRoot = join(projectRoot, "Ohhike Obsidian Vault");
export const mapPath = join(vaultRoot, "Harita.md");

export const requiredFields = [
  "id",
  "baslik",
  "tip",
  "durum",
  "alan",
  "guncellenme",
  "ozet",
];

export const allowedTypes = new Set([
  "baslangic",
  "urun",
  "tasarim",
  "sistem",
  "durum",
  "rehber",
  "plan",
  "karar",
  "arsiv",
  "sablon",
]);

export const allowedStatuses = new Set([
  "aktif",
  "taslak",
  "planlandi",
  "beklemede",
  "tamamlandi",
  "arsivlendi",
]);

const groupDefinitions = [
  ["durum", "Canlı durum", "Şu an ne durumda ve sıradaki iş ne?"],
  ["sistem", "Sistem", "Kod tabanı, sınırlar ve bağlam yönetimi."],
  ["urun", "Ürün", "Kullanıcı, kapsam ve ürün dili."],
  ["tasarim", "Tasarım", "Görsel sistem, prensipler ve varlıklar."],
  ["karar", "Kararlar", "Mimari karar kayıtları ve gerekçeleri."],
  ["rehber", "Rehberler", "Tekrarlanabilir uygulama adımları."],
  ["plan", "Planlar", "Henüz tamamlanmamış işlerin tasarımı."],
  ["baslangic", "Başlangıç", "Vault kullanım ve yönlendirme notları."],
  ["arsiv", "Arşiv", "Güncel olmayan geçmiş kayıtlar."],
  ["sablon", "Şablonlar", "Yeni not oluştururken kullanılacak kalıplar."],
];

export function toPosixPath(value) {
  return value.split(sep).join("/");
}

export function parseFrontmatter(content) {
  const normalized = content.replaceAll("\r\n", "\n");
  if (!normalized.startsWith("---\n")) {
    return { data: {}, body: normalized, hasFrontmatter: false };
  }

  const closingMarker = normalized.indexOf("\n---\n", 4);
  if (closingMarker === -1) {
    return { data: {}, body: normalized, hasFrontmatter: false };
  }

  const raw = normalized.slice(4, closingMarker);
  const data = {};

  for (const line of raw.split("\n")) {
    if (!line.trim() || line.trimStart().startsWith("#")) continue;
    const colon = line.indexOf(":");
    if (colon === -1) continue;
    const key = line.slice(0, colon).trim();
    let value = line.slice(colon + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    data[key] = value;
  }

  return {
    data,
    body: normalized.slice(closingMarker + 5),
    hasFrontmatter: true,
  };
}

async function collectMarkdownFiles(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const files = [];

  for (const entry of entries) {
    if (entry.name === ".obsidian") continue;
    const fullPath = join(directory, entry.name);
    if (entry.isDirectory()) {
      files.push(...(await collectMarkdownFiles(fullPath)));
    } else if (entry.isFile() && entry.name.endsWith(".md")) {
      files.push(fullPath);
    }
  }

  return files;
}

export async function readVaultNotes({ includeMap = true } = {}) {
  const files = await collectMarkdownFiles(vaultRoot);
  const selected = includeMap ? files : files.filter((path) => path !== mapPath);
  const notes = [];

  for (const fullPath of selected.sort()) {
    const content = await readFile(fullPath, "utf8");
    const parsed = parseFrontmatter(content);
    notes.push({
      ...parsed,
      content,
      fullPath,
      relativePath: toPosixPath(relative(vaultRoot, fullPath)),
    });
  }

  return notes;
}

function noteLink(note) {
  const target = note.relativePath.replace(/\.md$/, "");
  return `[[${target}|${note.data.baslik}]]`;
}

export function buildMapContent(notes, date = new Date().toISOString().slice(0, 10)) {
  const lines = [
    "---",
    "id: vault-harita",
    "baslik: Ohhike Vault Haritası",
    "tip: baslangic",
    "durum: aktif",
    "alan: genel",
    `guncellenme: ${date}`,
    "ozet: Vault içindeki güncel notları rollerine göre gösteren otomatik indeks.",
    "otomatik: true",
    "---",
    "",
    "# Ohhike Vault Haritası",
    "",
    "> [!warning] Otomatik üretilir",
    "> Bu dosyayı elle düzenlemeyin. `pnpm vault:index` komutunu çalıştırın.",
    "",
    "## Nasıl kullanılır?",
    "",
    "```text",
    "İş / soru",
    "  → Harita ile doğru notu bul",
    "  → ilgili Durum / Rehber / ADR notunu oku",
    "  → koda bak ve değişikliği yap",
    "  → yapısal değişikliği aynı turda Vault'a işle",
    "  → pnpm vault:check",
    "```",
    "",
  ];

  for (const [type, heading, description] of groupDefinitions) {
    const group = notes
      .filter((note) => note.data.tip === type)
      .sort((a, b) => a.data.baslik.localeCompare(b.data.baslik, "tr"));

    if (group.length === 0) continue;
    lines.push(`## ${heading}`, "", description, "");
    for (const note of group) {
      lines.push(`- ${noteLink(note)} — ${note.data.ozet}`);
    }
    lines.push("");
  }

  lines.push(
    "## Not rolleri",
    "",
    "| Tip | Sorduğu soru |",
    "| --- | --- |",
    "| Durum | Şu an ne durumda? |",
    "| ADR | Neden böyle yaptık? |",
    "| Rehber | Bunu güvenli ve tekrarlanabilir biçimde nasıl yaparım? |",
    "| Plan | Sırada ne var, henüz ne kesin değil? |",
    "| Arşiv | Geçmişte ne olmuştu? |",
    "",
  );

  return `${lines.join("\n").trimEnd()}\n`;
}
