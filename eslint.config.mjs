import { houseStyle } from "./vendor/house-style/eslint.config.js";

export default [
  ...houseStyle({
    root: import.meta.dirname,
    web: "ui/app",
    tailwind: { css: "ui/app/app.css", order: true },
    server: "backend/src",
    tests: ["backend/src/**/*.test.ts", "shared/src/**/*.test.ts", "ui/app/**/*.test.{ts,tsx}"],
    defaultExports: ["ui/app/root.tsx", "ui/app/routes.ts", "ui/app/components/Layout.tsx", "ui/app/routes/**"],
    console: [
      "backend/src/db/capture-osm.ts",
      "backend/src/db/migrate.ts",
      "backend/src/db/seed.ts",
      "backend/src/db/seed-users.ts",
      "backend/src/db/set-role.ts",
      "backend/src/server.ts",
      "scripts/generate-data-sources.ts",
    ],
    typed: {
      allowDefaultProject: [
        "playwright.config.ts",
        "vitest.config.ts",
        "vitest.workspace.ts",
        "scripts/generate-data-sources.ts",
      ],
    },
    ignores: ["docs/**", "ui/build/**", "ui/.react-router/**", "e2e/.data/**", "playwright-report/**"],
  }),
  {
    name: "prm/tailwind-marker-classes",
    files: ["ui/app/**/*.{ts,tsx}"],
    rules: {
      "better-tailwindcss/no-unknown-classes": [
        "error",
        { ignore: ["has-selection", "sheet-peek", "sheet-full", "map-fallback"] },
      ],
    },
  },
  {
    name: "prm/no-unnecessary-type-assertion-off",
    files: ["**/*.{ts,tsx}"],
    rules: { "@typescript-eslint/no-unnecessary-type-assertion": "off" },
  },
];
