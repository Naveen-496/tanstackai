// drizzle.config.ts
import { defineConfig } from "drizzle-kit";

export default defineConfig({
  dialect: "postgresql",
  schema: "./schemas",
  dbCredentials: {
    url: process.env.DATABASE_URL ?? "",
  },
});
