import { eventLenses, placeCategories, type EventLens, type PlaceCategory } from "@public-resource-map/shared";
import { CITIES } from "./cities";

export interface MapCamera {
  zoom: number;
  lat: number;
  lng: number;
}

export interface MapView {
  city?: string;
  q?: string;
  f?: PlaceCategory[];
  when?: Exclude<EventLens, "all">;
  map?: MapCamera;
  place?: string;
}

const isCategory = (value: string): value is PlaceCategory => (placeCategories as readonly string[]).includes(value);
const isLens = (value: string): value is EventLens => (eventLenses as readonly string[]).includes(value);

function parseCamera(value: string | null): MapCamera | undefined {
  const parts = value?.split("/").map(Number);
  if (!parts || parts.length !== 3 || parts.some((n) => !Number.isFinite(n))) return undefined;
  const [zoom, lat, lng] = parts;
  if (zoom < 0 || zoom > 22 || Math.abs(lat) > 90 || Math.abs(lng) > 180) return undefined;
  return { zoom, lat, lng };
}

export function parseMapSearch(search: string): MapView {
  const params = new URLSearchParams(search);
  const view: MapView = {};
  const city = params.get("city");
  if (city && CITIES.some((c) => c.id === city)) view.city = city;
  const q = params.get("q")?.trim();
  if (q) view.q = q;
  const f = [...new Set((params.get("f") ?? "").split(",").filter(isCategory))];
  if (f.length > 0) view.f = f;
  const when = params.get("when");
  if (when && isLens(when) && when !== "all") view.when = when;
  const camera = parseCamera(params.get("map"));
  if (camera) view.map = camera;
  const place = params.get("place")?.trim();
  if (place) view.place = place;
  return view;
}

export function mapSearch(view: MapView): string {
  const parts: string[] = [];
  const put = (key: string, value: string) =>
    parts.push(`${key}=${encodeURIComponent(value).replace(/%2C/g, ",").replace(/%2F/g, "/")}`);
  if (view.city) put("city", view.city);
  if (view.q?.trim()) put("q", view.q.trim());
  if (view.f?.length) put("f", view.f.join(","));
  if (view.when) put("when", view.when);
  if (view.map) put("map", `${Math.round(view.map.zoom)}/${view.map.lat.toFixed(5)}/${view.map.lng.toFixed(5)}`);
  return parts.length ? `?${parts.join("&")}` : "";
}

const MAP_KEYS = new Set(["city", "q", "f", "when", "map", "place"]);

export function mapSearchKeeping(view: MapView, current: string): string {
  const own = mapSearch(view);
  const foreign = [...new URLSearchParams(current)].filter(([key]) => !MAP_KEYS.has(key));
  if (foreign.length === 0) return own;
  const rest = new URLSearchParams(foreign).toString();
  return own ? `${own}&${rest}` : `?${rest}`;
}

export function mapPath(view: MapView): string {
  const { place, ...rest } = view;
  return `${place ? `/places/${encodeURIComponent(place)}` : "/"}${mapSearch(rest)}`;
}

export function mapShareUrl(
  view: MapView,
  origin: string = window.location.origin,
  base: string = import.meta.env.BASE_URL,
): string {
  return new URL(mapPath(view).slice(1), `${origin}${base}`).href;
}
