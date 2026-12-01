import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router";
import { useAppStore } from "~/stores/appStore";
import { mapPath, mapSearchKeeping, parseMapSearch, type MapCamera } from "~/lib/mapUrl";

export interface LoadedView {
  camera: MapCamera | undefined;
  city: boolean;
}

export function useMapUrl() {
  const location = useLocation();
  const navigate = useNavigate();
  const readUrl = useAppStore((s) => s.readUrl);
  const city = useAppStore((s) => s.city.id);
  const search = useAppStore((s) => s.search);
  const categories = useAppStore((s) => s.categories);
  const lens = useAppStore((s) => s.lens);
  const [loaded, setLoaded] = useState<LoadedView | null>(null);
  const [camera, setCamera] = useState<MapCamera | null>(null);

  useEffect(() => {
    const view = parseMapSearch(window.location.search);
    readUrl(view);
    if (view.place && !window.location.pathname.includes("/places/")) {
      void navigate(mapPath(view), { replace: true });
    }
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the URL is only read on the client, once, after the first render
    setCamera(view.map ?? null);
    setLoaded({ camera: view.map, city: view.city !== undefined });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- the URL is read once, on load; later changes are ours
  }, []);

  useEffect(() => {
    if (!loaded || new URLSearchParams(window.location.search).has("place")) return;
    const next = mapSearchKeeping(
      { city, q: search, f: categories, when: lens === "all" ? undefined : lens, map: camera ?? undefined },
      window.location.search,
    );
    if (next === window.location.search) return;
    window.history.replaceState(window.history.state, "", `${window.location.pathname}${next}${window.location.hash}`);
  }, [loaded, city, search, categories, lens, camera, location.pathname, location.search, location.key]);

  return { loaded, camera, setCamera };
}
