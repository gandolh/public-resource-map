import { useQuery } from "@tanstack/react-query";
import type {
  Event,
  EventLens,
  PaginatedResponse,
  Place,
  PlaceCategory,
  WhatsOnItem,
} from "@public-resource-map/shared";
import { fetchAllPlaces, fetchAllWhatsOn, fetchPlace, fetchPlaceEvents, fetchWhatsOn } from "~/lib/api";

export function usePlaces(input: { city: string; categories: PlaceCategory[]; lens: EventLens }) {
  return useQuery<PaginatedResponse<Place>>({
    queryKey: ["places", input.city, [...input.categories].sort().join(","), input.lens],
    queryFn: ({ signal }) => fetchAllPlaces(input, signal),
    placeholderData: (prev) => prev,
  });
}

export function usePlace(id: string | null | undefined) {
  return useQuery<Place>({
    queryKey: ["place", id],
    queryFn: ({ signal }) => {
      if (!id) throw new Error("usePlace runs only once it has an id");
      return fetchPlace(id, signal);
    },
    enabled: Boolean(id),
  });
}

export function usePlaceEvents(id: string | null | undefined) {
  return useQuery<PaginatedResponse<Event>>({
    queryKey: ["place-events", id],
    queryFn: ({ signal }) => {
      if (!id) throw new Error("usePlaceEvents runs only once it has an id");
      return fetchPlaceEvents(id, "all", signal);
    },
    enabled: Boolean(id),
  });
}

export function useWhatsOn(input: {
  city: string;
  categories: PlaceCategory[];
  lens: EventLens;
  everything?: boolean;
}) {
  const { everything = false, ...query } = input;
  return useQuery<PaginatedResponse<WhatsOnItem>>({
    queryKey: ["whats-on", query.city, [...query.categories].sort().join(","), query.lens, everything],
    queryFn: ({ signal }) => (everything ? fetchAllWhatsOn(query, signal) : fetchWhatsOn(query, signal)),
    placeholderData: (prev) => prev,
  });
}
