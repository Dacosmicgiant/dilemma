// This file configures Prisma for the DILEMMA backend
import "dotenv/config";
import { defineConfig } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
  },
  datasource: {           // ✅ Singular
    url: process.env.DATABASE_URL,
  },
});