import { useLocationStore } from "~/stores/locationStore";

export function useUserLocation() {
  const coords = useLocationStore((s) => s.coords);
  const loading = useLocationStore((s) => s.loading);
  const error = useLocationStore((s) => s.error);
  const request = useLocationStore((s) => s.requestLocation);
  return { coords, loading, error, request };
}
