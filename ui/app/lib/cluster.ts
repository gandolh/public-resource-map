import type { Coordinates, Place } from "@public-resource-map/shared";

export interface PlaceCluster {
  id: string;
  center: Coordinates;
  places: Place[];
  eventCount: number;
}

export interface Point {
  x: number;
  y: number;
}

export function clusterPlaces(places: Place[], project: (coords: Coordinates) => Point, cellPx = 72): PlaceCluster[] {
  const cells = new Map<string, Place[]>();

  for (const place of places) {
    const { x, y } = project(place.coordinates);
    const key = `${Math.floor(x / cellPx)}:${Math.floor(y / cellPx)}`;
    const bucket = cells.get(key);
    if (bucket) bucket.push(place);
    else cells.set(key, [place]);
  }

  const clusters: PlaceCluster[] = [];
  for (const [key, members] of cells) {
    const [only] = members;
    if (only && members.length === 1) {
      clusters.push({
        id: only.id,
        center: only.coordinates,
        places: members,
        eventCount: only.upcomingEventCount ?? 0,
      });
      continue;
    }
    let lat = 0;
    let lng = 0;
    let eventCount = 0;
    for (const m of members) {
      lat += m.coordinates.lat;
      lng += m.coordinates.lng;
      eventCount += m.upcomingEventCount ?? 0;
    }
    clusters.push({
      id: `c${key}:${members.length}`,
      center: { lat: lat / members.length, lng: lng / members.length },
      places: members,
      eventCount,
    });
  }
  return clusters;
}
