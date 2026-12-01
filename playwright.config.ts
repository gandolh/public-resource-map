import { defineConfig, devices } from "@playwright/test";
import path from "node:path";
import { randomBytes } from "node:crypto";

const API_PORT = 3101;
const UI_PORT = 5174;
const BASE = "/prm/";
const db = path.resolve(__dirname, "e2e/.data/app.e2e.db");

process.env.PRM_E2E_PASSWORD ??= randomBytes(18).toString("base64url");

export default defineConfig({
  testDir: "e2e",
  fullyParallel: true,
  forbidOnly: true,
  retries: 0,
  reporter: [["list"], ["html", { open: "never" }]],
  use: {
    baseURL: `http://localhost:${UI_PORT}${BASE}`,
    trace: "retain-on-failure",
    locale: "en-GB",
    timezoneId: "Europe/Bucharest",
    geolocation: { latitude: 45.7537, longitude: 21.2257 },
    permissions: ["geolocation"],
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: [
    {
      command:
        `rm -f "${db}" "${db}-wal" "${db}-shm" && mkdir -p "$(dirname "${db}")"` +
        " && npx tsx src/db/migrate.ts && npx tsx src/db/seed.ts && npx tsx src/db/seed-users.ts" +
        " && npx tsx src/server.ts",
      cwd: "backend",
      url: `http://127.0.0.1:${API_PORT}/api/places?pageSize=1`,
      reuseExistingServer: false,
      timeout: 120_000,
      env: {
        PORT: String(API_PORT),
        DATABASE_PATH: db,
        PUBLIC_ORIGIN: `http://localhost:${UI_PORT}`,
        PRM_BASE: BASE,
        SEED_DEMO_USERNAME: "e2e-demo",
        SEED_DEMO_PASSWORD: process.env.PRM_E2E_PASSWORD,
        SEED_USERNAME: "e2e-admin",
        SEED_PASSWORD: process.env.PRM_E2E_PASSWORD,
        SEED_ROLE: "admin",
      },
    },
    {
      command: `npm run build && npx vite preview --outDir build/client --port ${UI_PORT} --strictPort`,
      cwd: "ui",
      url: `http://localhost:${UI_PORT}${BASE}`,
      reuseExistingServer: false,
      timeout: 240_000,
      env: {
        PORT: String(API_PORT),
        PRM_BASE: BASE,
        VITE_API_URL: "/prm-api",
      },
    },
  ],
});
