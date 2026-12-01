import { reactRouter } from "@react-router/dev/vite";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig, type ProxyOptions } from "vite";
import tsconfigPaths from "vite-tsconfig-paths";
import path from "path";

const base = process.env.PRM_BASE ?? "/";

function devProxy(): Record<string, ProxyOptions> {
  return {
    "/prm-api": {
      target: `http://localhost:${process.env.PORT ?? 3001}`,
      rewrite: (url) => url.replace(/^\/prm-api/, ""),
    },
  };
}

export default defineConfig({
  base,
  plugins: [tailwindcss(), reactRouter(), tsconfigPaths()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./app"),
    },
  },
  server: { proxy: devProxy() },
});
