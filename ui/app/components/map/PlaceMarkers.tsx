import { useCallback, useEffect, useMemo, useState } from "react";
import { Marker, useMap } from "react-leaflet";
import L from "leaflet";
import type { Coordinates, Place } from "@public-resource-map/shared";
import { categoryColor, categoryIconMarkup } from "~/lib/categories";
import { clusterPlaces, type PlaceCluster } from "~/lib/cluster";

const PIN = 30;
const PIN_SELECTED = 38;

function pinIcon(place: Place, selected: boolean): L.DivIcon {
  const size = selected ? PIN_SELECTED : PIN;
  const glyph = Math.round(size * 0.46);
  const count = place.upcomingEventCount ?? 0;
  const html =
    `<div class="cmp${selected ? " is-selected" : ""}" aria-hidden="true" ` +
    `style="width:${size}px;height:${size}px;--c:${categoryColor(place.category)}">` +
    `<div class="cmp-drop"><span class="cmp-ico">` +
    categoryIconMarkup(place.category, glyph, "currentColor") +
    `</span></div>` +
    (count > 0 ? `<span class="cmp-badge">${count > 99 ? "99+" : count}</span>` : "") +
    `</div>`;

  return L.divIcon({
    html,
    className: "cm-pin",
    iconSize: [size, size],
    iconAnchor: [size / 2, size],
    popupAnchor: [0, -size],
  });
}

function clusterIcon(cluster: PlaceCluster): L.DivIcon {
  const n = cluster.places.length;
  const size = n < 5 ? 32 : n < 10 ? 37 : n < 25 ? 42 : n < 50 ? 47 : 52;
  const font = n < 10 ? 13 : n < 100 ? 13.5 : 12.5;
  const events = cluster.eventCount;
  const html =
    `<div aria-hidden="true" style="position:relative;width:${size}px;height:${size}px">` +
    `<div class="cmc" style="width:${size}px;height:${size}px;font-size:${font}px">${n}</div>` +
    (events > 0 ? `<span class="cmc-badge">${events > 99 ? "99+" : events}</span>` : "") +
    `</div>`;
  return L.divIcon({
    html,
    className: "cm-cluster",
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
  });
}

function onActivateKey(activate: () => void) {
  return (e: L.LeafletEvent) => {
    const key = (e as L.LeafletKeyboardEvent).originalEvent.key;
    if (key !== "Enter" && key !== " ") return;
    (e as L.LeafletKeyboardEvent).originalEvent.preventDefault();
    activate();
  };
}

interface PlaceMarkersProps {
  places: Place[];
  selectedId: string | null;
  onSelect: (place: Place) => void;
  clusterLabel: (n: number) => string;
  pinLabel: (place: Place) => string;
}

export function PlaceMarkers({ places, selectedId, onSelect, clusterLabel, pinLabel }: PlaceMarkersProps) {
  const map = useMap();
  const [zoom, setZoom] = useState(() => map.getZoom());

  useEffect(() => {
    const onZoom = () => setZoom(map.getZoom());
    map.on("zoomend", onZoom);
    return () => {
      map.off("zoomend", onZoom);
    };
  }, [map]);

  const project = useCallback((coords: Coordinates) => map.project([coords.lat, coords.lng], zoom), [map, zoom]);

  const clusters = useMemo(
    () => (zoom >= 16 ? clusterPlaces(places, project, 1) : clusterPlaces(places, project)),
    [places, project, zoom],
  );

  const zoomTo = (cluster: PlaceCluster) => {
    const bounds = L.latLngBounds(
      cluster.places.map((p) => [p.coordinates.lat, p.coordinates.lng] as [number, number]),
    );
    map.flyToBounds(bounds, { padding: [72, 72], maxZoom: 17, duration: 0.45 });
  };

  return (
    <>
      {clusters.map((cluster) => {
        const [place] = cluster.places;
        if (place && cluster.places.length === 1) {
          const selected = place.id === selectedId;
          return (
            <Marker
              key={place.id}
              position={[place.coordinates.lat, place.coordinates.lng]}
              icon={pinIcon(place, selected)}
              zIndexOffset={selected ? 1000 : 0}
              title={pinLabel(place)}
              keyboard
              eventHandlers={{ click: () => onSelect(place), keydown: onActivateKey(() => onSelect(place)) }}
            />
          );
        }

        return (
          <Marker
            key={cluster.id}
            position={[cluster.center.lat, cluster.center.lng]}
            icon={clusterIcon(cluster)}
            title={clusterLabel(cluster.places.length)}
            keyboard
            eventHandlers={{
              click: () => zoomTo(cluster),
              keydown: onActivateKey(() => zoomTo(cluster)),
            }}
          />
        );
      })}
    </>
  );
}
