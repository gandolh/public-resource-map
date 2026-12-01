import { writeFileSync } from "node:fs";
import { renderDataSources } from "@public-resource-map/shared";

const target = new URL("../DATA_SOURCES.md", import.meta.url);
writeFileSync(target, renderDataSources());
console.log(`wrote ${target.pathname.split("/").pop() ?? "DATA_SOURCES.md"}`);
