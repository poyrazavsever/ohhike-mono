import { defineConfig } from "drizzle-kit";

export default defineConfig({
  dialect: "sqlite",
  out: "./drizzle",
  schema: "./src/db/schema.ts",
  dbCredentials: {
    url: process.env.DATABASE_PATH ?? "./data/ohhike.sqlite",
  },
  strict: true,
  verbose: true,
});
