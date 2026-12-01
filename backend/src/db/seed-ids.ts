import { createHash } from "node:crypto";

const NAMESPACE = Buffer.from("8f0c2a5e6b1d4c3a9e7f20b4d6a1c853", "hex");

export function seedId(key: string): string {
  const hash = createHash("sha1").update(NAMESPACE).update(key).digest();
  hash[6] = (hash[6] & 0x0f) | 0x50;
  hash[8] = (hash[8] & 0x3f) | 0x80; // RFC variant
  const hex = hash.subarray(0, 16).toString("hex");
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

export const osmKey = (osmType: string, osmId: string) => `osm:${osmType}/${osmId}`;

export const SEED = {
  places: {
    tmArtMuseum: seedId(osmKey("node", "2634652196")),
    buArtMuseum: seedId(osmKey("node", "2634652837")),
    tmPiataVictoriei: seedId("venue:timisoara/piata-victoriei"),
  },
} as const;
