import { useEffect, useRef } from "react";
import { useMap } from "react-leaflet";
import { useAppStore } from "~/stores/appStore";

export function CityRecenter({
  lat,
  lng,
  zoom,
  keepFirst,
  onRecenter,
}: {
  lat: number;
  lng: number;
  zoom: number;
  keepFirst: boolean;
  onRecenter: () => void;
}) {
  const map = useMap();
  const key = `${lat},${lng},${zoom}`;
  const centred = useRef(keepFirst ? key : null);
  useEffect(() => {
    if (centred.current === key) return;
    centred.current = key;
    if (useAppStore.getState().selectedId !== null) return;
    map.setView([lat, lng], zoom, { animate: true });
    onRecenter();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- recentre on a city change only
  }, [map, key, lat, lng, zoom]);
  return null;
}
