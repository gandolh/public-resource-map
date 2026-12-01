import type {
  Event,
  EventLens,
  PaginatedResponse,
  Place,
  PlaceCategory,
  WhatsOnItem,
} from "@public-resource-map/shared";

const API_BASE = import.meta.env.VITE_API_URL ?? "http://localhost:3001";

export class ApiRequestError extends Error {
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
    this.name = "ApiRequestError";
  }
}

async function request<T>(path: string, signal?: AbortSignal): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, { signal });
  if (!res.ok) {
    let message = `Request failed (${res.status})`;
    try {
      const body = (await res.json()) as { message?: string };
      if (body?.message) message = body.message;
    } catch {
      /* non-JSON error body — keep the status message */
    }
    throw new ApiRequestError(res.status, message);
  }
  return res.json() as Promise<T>;
}

function query(params: Record<string, string | number | undefined>): string {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== "") search.set(key, String(value));
  }
  const qs = search.toString();
  return qs ? `?${qs}` : "";
}

export interface PlacesQueryInput {
  city?: string;
  categories?: PlaceCategory[];
  lens?: EventLens;
  page?: number;
  pageSize?: number;
}

const PLACES_PAGE_SIZE = 1000;
const MAX_PLACE_PAGES = 10;

export function fetchPlaces(input: PlacesQueryInput, signal?: AbortSignal): Promise<PaginatedResponse<Place>> {
  return request(
    `/api/places${query({
      city: input.city,
      category: input.categories?.length ? input.categories.join(",") : undefined,
      lens: input.lens ?? "all",
      page: input.page,
      pageSize: input.pageSize ?? PLACES_PAGE_SIZE,
    })}`,
    signal,
  );
}

export async function fetchAllPlaces(input: PlacesQueryInput, signal?: AbortSignal): Promise<PaginatedResponse<Place>> {
  const first = await fetchPlaces({ ...input, page: 1, pageSize: PLACES_PAGE_SIZE }, signal);
  const pages = Math.ceil(first.total / PLACES_PAGE_SIZE);
  if (pages <= 1) return first;

  const fetched = Math.min(pages, MAX_PLACE_PAGES);
  if (pages > MAX_PLACE_PAGES) {
    // eslint-disable-next-line no-console -- tells the developer a list was cut short by its page cap; there is no logger in the browser
    console.warn(
      `Loading ${fetched * PLACES_PAGE_SIZE} of ${first.total} places: past the ${MAX_PLACE_PAGES}-page cap.`,
    );
  }
  const rest = await Promise.all(
    Array.from({ length: fetched - 1 }, (_, i) =>
      fetchPlaces({ ...input, page: i + 2, pageSize: PLACES_PAGE_SIZE }, signal),
    ),
  );
  return {
    ...first,
    data: [first, ...rest].flatMap((p) => p.data),
    page: 1,
    pageSize: first.total,
  };
}

export function fetchPlace(id: string, signal?: AbortSignal): Promise<Place> {
  return request(`/api/places/${encodeURIComponent(id)}`, signal);
}

export function fetchPlaceEvents(
  id: string,
  lens: EventLens = "all",
  signal?: AbortSignal,
): Promise<PaginatedResponse<Event>> {
  return request(`/api/places/${encodeURIComponent(id)}/events${query({ lens })}`, signal);
}

export interface WhatsOnQueryInput {
  city?: string;
  categories?: PlaceCategory[];
  lens?: EventLens;
  page?: number;
  pageSize?: number;
}

export function fetchWhatsOn(input: WhatsOnQueryInput, signal?: AbortSignal): Promise<PaginatedResponse<WhatsOnItem>> {
  return request(
    `/api/whats-on${query({
      city: input.city,
      category: input.categories?.length ? input.categories.join(",") : undefined,
      lens: input.lens ?? "all",
      page: input.page ?? 1,
      pageSize: input.pageSize ?? 40,
    })}`,
    signal,
  );
}

const WHATS_ON_PAGE_SIZE = 100;
const MAX_WHATS_ON_PAGES = 10;

export async function fetchAllWhatsOn(
  input: WhatsOnQueryInput,
  signal?: AbortSignal,
): Promise<PaginatedResponse<WhatsOnItem>> {
  const first = await fetchWhatsOn({ ...input, page: 1, pageSize: WHATS_ON_PAGE_SIZE }, signal);
  const pages = Math.ceil(first.total / WHATS_ON_PAGE_SIZE);
  if (pages <= 1) return first;

  const fetched = Math.min(pages, MAX_WHATS_ON_PAGES);
  if (pages > MAX_WHATS_ON_PAGES) {
    // eslint-disable-next-line no-console -- tells the developer a list was cut short by its page cap; there is no logger in the browser
    console.warn(
      `Loading ${fetched * WHATS_ON_PAGE_SIZE} of ${first.total} events: past the ${MAX_WHATS_ON_PAGES}-page cap.`,
    );
  }
  const rest = await Promise.all(
    Array.from({ length: fetched - 1 }, (_, i) =>
      fetchWhatsOn({ ...input, page: i + 2, pageSize: WHATS_ON_PAGE_SIZE }, signal),
    ),
  );
  return {
    ...first,
    data: [first, ...rest].flatMap((p) => p.data),
    page: 1,
    pageSize: first.total,
  };
}

export interface ArchiveQueryInput {
  city?: string;
  categories?: string[];
  page?: number;
}

export function fetchArchive(input: ArchiveQueryInput, signal?: AbortSignal): Promise<PaginatedResponse<WhatsOnItem>> {
  return request(
    `/api/archive${query({
      city: input.city,
      category: input.categories?.length ? input.categories.join(",") : undefined,
      page: input.page ?? 1,
      pageSize: 30,
    })}`,
    signal,
  );
}
