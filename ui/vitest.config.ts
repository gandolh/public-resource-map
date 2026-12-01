import { fileURLToPath } from "node:url";
import { defineProject } from "vitest/config";

export default defineProject({
  resolve: {
    alias: { "~": fileURLToPath(new URL("./app", import.meta.url)) },
  },
  test: {
    name: "ui",
    environment: "node",
    include: ["app/**/*.test.{ts,tsx}"],
  },
});
