import { config as loadDotEnv } from "dotenv";
import { fileURLToPath } from "node:url";

const packageEnvPath = fileURLToPath(new URL("../../.env", import.meta.url));
const rootEnvPath = fileURLToPath(new URL("../../../../.env", import.meta.url));

export function loadEnvironmentFiles() {
  loadDotEnv({ path: packageEnvPath, quiet: true });
  loadDotEnv({ path: rootEnvPath, quiet: true });
}
