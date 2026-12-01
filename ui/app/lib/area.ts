import type { Coordinates } from "@public-resource-map/shared";

export type AreaRing = [number, number][];

export const MIN_AREA_VERTICES = 3;

export function pointInRing(point: Coordinates, ring: AreaRing): boolean {
  if (ring.length < MIN_AREA_VERTICES) return false;
  const { lat: y, lng: x } = point;
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [yi, xi] = ring[i];
    const [yj, xj] = ring[j];
    const crosses = yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi;
    if (crosses) inside = !inside;
  }
  return inside;
}

export function inArea(point: Coordinates, area: AreaRing | null): boolean {
  return area === null || pointInRing(point, area);
}
