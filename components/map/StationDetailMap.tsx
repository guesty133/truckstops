
"use client";

import { useEffect } from "react";
import Map, {
  Marker,
  NavigationControl,
} from "react-map-gl/maplibre";
import { setWorkerUrl } from "maplibre-gl";
import { MapPin } from "lucide-react";

type Props = {
  latitude: number;
  longitude: number;
  name: string;
};

export default function StationDetailMap({
  latitude,
  longitude,
  name,
}: Props) {
  useEffect(() => {
    setWorkerUrl(
      new URL(
        "maplibre-gl/dist/maplibre-gl-worker.mjs",
        import.meta.url
      ).toString()
    );
  }, []);

  return (
    <div className="h-[350px] w-full overflow-hidden rounded-xl border border-slate-200">
      <Map
        initialViewState={{
          latitude,
          longitude,
          zoom: 13,
        }}
        mapStyle="https://tiles.openfreemap.org/styles/liberty"
        style={{ width: "100%", height: "100%" }}
      >
        <NavigationControl position="top-right" />

        <Marker
          latitude={latitude}
          longitude={longitude}
          anchor="bottom"
        >
          <div
            title={name}
            className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-white bg-blue-700 text-white shadow-lg"
          >
            <MapPin className="h-5 w-5" />
          </div>
        </Marker>
      </Map>
    </div>
  );
}
