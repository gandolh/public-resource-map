import preset from "./vendor/house-style/knip.json" with { type: "json" };

export default {
  ...preset,
  ignore: [...preset.ignore, "docs/**"],
  workspaces: {
    ".": { entry: ["scripts/*.{js,mjs,ts}", "e2e/*.spec.ts"] },
    ui: { entry: ["app/routes/**/*.tsx"] },
  },
};
