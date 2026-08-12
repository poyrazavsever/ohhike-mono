import { parseEnvironment } from "../config/env.js";
import { openDatabase } from "../db/client.js";
import { createAuth } from "./auth.js";

const database = openDatabase(":memory:");
const config = parseEnvironment({
  BETTER_AUTH_SECRET: "ohhike-auth-schema-generation-secret",
  LOG_LEVEL: "silent",
  NODE_ENV: "development",
});

export const auth = createAuth(database, config);
