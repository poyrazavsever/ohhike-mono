import { randomBytes } from "node:crypto";
import { access, readFile, writeFile } from "node:fs/promises";
import { constants } from "node:fs";
import { resolve } from "node:path";

const sourcePath = resolve(".env.selfhost.example");
const destinationPath = resolve(".env.selfhost");

try {
  await access(destinationPath, constants.F_OK);
  throw new Error(
    ".env.selfhost zaten var; mevcut secret ve instance ayarları korunarak işlem durduruldu.",
  );
} catch (error) {
  if (error instanceof Error && !Object.hasOwn(error, "code")) throw error;
  if (error && typeof error === "object" && "code" in error && error.code !== "ENOENT") throw error;
}

const template = await readFile(sourcePath, "utf8");
const secret = randomBytes(48).toString("base64url");
const output = template.replace(/^BETTER_AUTH_SECRET=.*$/m, `BETTER_AUTH_SECRET=${secret}`);

await writeFile(destinationPath, output, { flag: "wx", mode: 0o600 });
console.info(".env.selfhost güvenli bir auth secret ile oluşturuldu.");
console.info(
  "Production öncesi WEB_ORIGIN ve LANDING_ORIGIN değerlerini HTTPS adreslerinle güncelle.",
);
