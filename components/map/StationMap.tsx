
"use client";

import { useEffect, useRef } from "react";
import Map, {
  Marker,
  Popup,
  NavigationControl,
  type MapRef,
} from "react-map-gl/maplibre";
import { setWorkerUrl } from "maplibre-gl";
import type { Station } from "@/lib/types/station";
import { Truck } from "lucide-react";

setWorkerUrl(
  new URL(
    "maplibre-gl/dist/maplibre-gl-worker.mjs",
    import.meta.url
  ).toString()
);

type MappableStation = Station & {
  latitude: number;
  longitude: number;
};

type StationMapProps = {
  stations: MappableStation[];
  selectedStationId: number | null;
  onStationSelect: (id: number | null) => void;
};

export default function StationMap({
  stations,
  selectedStationId,
  onStationSelect,
}: StationMapProps) {
  const mapRef = useRef<MapRef>(null);

  const selectedStation =
    stations.find((station) => station.id === selectedStationId) ?? null;

  useEffect(() => {
    if (!selectedStation) return;

    mapRef.current?.flyTo({
      center: [
        selectedStation.longitude,
        selectedStation.latitude,
      ],
      zoom: 9,
      duration: 1200,
    });
  }, [selectedStation]);

  return (
    <div className="h-[650px] w-full overflow-hidden rounded-xl border">
      <Map
        ref={mapRef}
        initialViewState={{
          longitude: 24,
          latitude: -29,
          zoom: 4.5,
        }}
        mapStyle="https://tiles.openfreemap.org/styles/liberty"
        style={{ width: "100%", height: "100%" }}
      >
        <NavigationControl position="top-right" />

        {stations.map((station) => {
          const isSelected = station.id === selectedStationId;

          return (
            <Marker
              key={station.id}
              longitude={station.longitude}
              latitude={station.latitude}
              anchor="bottom"
              onClick={(event) => {
                event.originalEvent.stopPropagation();
                onStationSelect(station.id);
              }}
            >
              <button
                type="button"
                aria-label={`View ${station.name}`}
                className={`flex h-8 w-8 items-center justify-center rounded-full border-2 border-white text-white shadow-lg transition hover:scale-110 ${
                  isSelected
                    ? "bg-orange-600 scale-110"
                    : "bg-blue-700"
                }`}
              >
                 <Truck className="h-4 w-4" aria-hidden="true" />
              </button>
            </Marker>
          );
        })}

        {selectedStation && (
          <Popup
            longitude={selectedStation.longitude}
            latitude={selectedStation.latitude}
            anchor="bottom"
            onClose={() => onStationSelect(null)}
          >
            <div className="min-w-40 space-y-1 text-sm">
              <strong>{selectedStation.name}</strong>

              <p>
                {[selectedStation.city, selectedStation.province]
                  .filter(Boolean)
                  .join(", ")}
              </p>

              {selectedStation.brand && (
                <p>Brand: {selectedStation.brand}</p>
              )}

              {selectedStation.slug && (
                <a
                  className="text-blue-700 underline"
                  href={`/stations/${selectedStation.slug}`}
                >
                  View station
                </a>
              )}
            </div>
          </Popup>
        )}
      </Map>
    </div>
  );
}
