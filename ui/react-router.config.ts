import type { Config } from "@react-router/dev/config";

const basename = process.env.PRM_BASE ?? "/";

export default {
  ssr: false,
  basename,
} satisfies Config;
