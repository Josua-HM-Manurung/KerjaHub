import "dotenv/config";
import { defineConfig } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
    seed: "tsx prisma/seed.ts",
  },
  datasource: {
    // Falls back to an empty string so `prisma generate` (run on postinstall)
    // still works in environments where DATABASE_URL is not set yet.
    url: process.env.DATABASE_URL ?? "",
  },
});
