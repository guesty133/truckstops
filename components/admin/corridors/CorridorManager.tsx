
"use client";

import { useMemo, useState, useTransition } from "react";
import {
  MapPin,
  Search,
  Plus,
  Trash2,
  Route,
  Loader2,
  CheckCircle2,
  AlertCircle,
  ArrowUp,
  ArrowDown,
} from "lucide-react";

import {
  addStationToCorridor,
  removeStationFromCorridor,
  reorderCorridorStations,
} from "@/app/admin/dashboard/corridors/actions";

type Corridor = {
  id: number;
  name: string;
  slug: string;
  road_number: string | null;
  origin: string | null;
  destination: string | null;
  status: string | null;
};

type Station = {
  id: number;
  name: string;
  slug: string;
  brand: string | null;
  city: string | null;
  country: string | null;
  admin_region: string | null;
};

type AssignedStation = {
  id: number;
  name: string;
  brand: string | null;
  city: string | null;
  country: string | null;
};

type Assignment = {
  id: number;
  corridor_id: number;
  station_id: number;
  sequence_order: number;
  notes: string | null;
  station: AssignedStation | AssignedStation[] | null;
};


type Props = {
  corridors: Corridor[];
  stations: Station[];
  assignments: Assignment[];
};

export default function CorridorManager({
  corridors,
  stations,
  assignments,
}: Props) {
  const [selectedCorridorId, setSelectedCorridorId] = useState<number | null>(
    corridors[0]?.id ?? null
  );

  const [search, setSearch] = useState("");
  const [message, setMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const [isPending, startTransition] = useTransition();

  const selectedCorridor = corridors.find(
    (corridor) => corridor.id === selectedCorridorId
  );

  const assignedStations = useMemo(() => {
    return assignments
      .filter((item) => item.corridor_id === selectedCorridorId)
      .sort((a, b) => a.sequence_order - b.sequence_order);
  }, [assignments, selectedCorridorId]);

  const assignedStationIds = new Set(
    assignedStations.map((item) => item.station_id)
  );

  const availableStations = useMemo(() => {
    const query = search.trim().toLowerCase();

    return stations.filter((station) => {
      if (assignedStationIds.has(station.id)) return false;
      if (!query) return true;

      return [
        station.name,
        station.brand,
        station.city,
        station.country,
        station.admin_region,
      ]
        .filter(Boolean)
        .some((value) => value!.toLowerCase().includes(query));
    });
  }, [stations, assignedStations, search]);

  function handleAdd(stationId: number) {
    if (!selectedCorridorId) return;

    setMessage(null);

    startTransition(async () => {
      const result = await addStationToCorridor(
        selectedCorridorId,
        stationId
      );

      if (!result.success) {
        setMessage({
          type: "error",
          text: result.error ?? "Failed to add station.",
        });
        return;
      }

      setMessage({
        type: "success",
        text: "Station added successfully.",
      });

      window.location.reload();
    });
  }

  function handleRemove(stationId: number) {
    if (!selectedCorridorId) return;

    const confirmed = window.confirm(
      "Remove this station from the selected corridor?"
    );

    if (!confirmed) return;

    setMessage(null);

    startTransition(async () => {
      const result = await removeStationFromCorridor(
        selectedCorridorId,
        stationId
      );

      if (!result.success) {
        setMessage({
          type: "error",
          text: result.error ?? "Failed to remove station.",
        });
        return;
      }

      setMessage({
        type: "success",
        text: "Station removed successfully.",
      });

      window.location.reload();
    });
  }

  function handleMove(index: number, direction: "up" | "down") {
  if (!selectedCorridorId || isPending) return;

  const newOrder = assignedStations.map(
    (assignment) => assignment.station_id
  );

  const targetIndex = direction === "up" ? index - 1 : index + 1;

  if (targetIndex < 0 || targetIndex >= newOrder.length) return;

  // Swap the selected station with its neighbour.
  [newOrder[index], newOrder[targetIndex]] = [
    newOrder[targetIndex],
    newOrder[index],
  ];

  setMessage(null);

  startTransition(async () => {
    const result = await reorderCorridorStations(
      selectedCorridorId,
      newOrder
    );

    if (!result.success) {
      setMessage({
        type: "error",
        text: result.error ?? "Failed to update station order.",
      });
      return;
    }

    setMessage({
      type: "success",
      text: "Station order updated successfully.",
    });

    window.location.reload();
  });
}

function getStation(assignment: Assignment): AssignedStation | null {
  if (Array.isArray(assignment.station)) {
    return assignment.station[0] ?? null;
  }

  return assignment.station;
}

  return (
    <div className="space-y-6">
      {/* Corridor selector */}
      <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
        <div className="mb-4 flex items-center gap-2">
          <Route className="h-5 w-5 text-blue-600" />
          <h2 className="font-semibold">Select corridor</h2>
        </div>

        {corridors.length === 0 ? (
          <p className="text-sm text-gray-500">
            No corridors have been created yet.
          </p>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {corridors.map((corridor) => {
              const active = selectedCorridorId === corridor.id;

              return (
                <button
                  key={corridor.id}
                  type="button"
                  onClick={() => {
                    setSelectedCorridorId(corridor.id);
                    setMessage(null);
                  }}
                  className={`rounded-lg border p-4 text-left transition ${
                    active
                      ? "border-blue-600 bg-blue-50 ring-1 ring-blue-600"
                      : "border-gray-200 hover:border-blue-300"
                  }`}
                >
                  <p className="font-semibold text-gray-900">
                    {corridor.road_number || corridor.name}
                  </p>

                  <p className="mt-1 text-sm text-gray-500">
                    {corridor.origin || "Origin"} →{" "}
                    {corridor.destination || "Destination"}
                  </p>

                  <p className="mt-2 text-xs text-gray-500">
                    {
                      assignments.filter(
                        (item) => item.corridor_id === corridor.id
                      ).length
                    }{" "}
                    assigned stations
                  </p>
                </button>
              );
            })}
          </div>
        )}
      </section>

      {selectedCorridor && (
        <>
          {/* Feedback */}
          {message && (
            <div
              className={`flex items-center gap-2 rounded-lg border p-3 text-sm ${
                message.type === "success"
                  ? "border-green-200 bg-green-50 text-green-700"
                  : "border-red-200 bg-red-50 text-red-700"
              }`}
              role="status"
            >
              {message.type === "success" ? (
                <CheckCircle2 className="h-4 w-4 shrink-0" />
              ) : (
                <AlertCircle className="h-4 w-4 shrink-0" />
              )}
              {message.text}
            </div>
          )}

          <div className="grid gap-6 lg:grid-cols-2">
            {/* Assigned stations */}
            <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
              <div className="mb-4 flex items-center justify-between gap-3">
                <div>
                  <h2 className="font-semibold">
                    Assigned stations
                  </h2>
                  <p className="text-sm text-gray-500">
                    {selectedCorridor.road_number || selectedCorridor.name}
                  </p>
                </div>

                <span className="rounded-full bg-blue-100 px-3 py-1 text-xs font-semibold text-blue-700">
                  {assignedStations.length} stations
                </span>
              </div>

              {assignedStations.length === 0 ? (
                <div className="rounded-lg border border-dashed border-gray-300 p-8 text-center">
                  <MapPin className="mx-auto h-8 w-8 text-gray-400" />
                  <p className="mt-3 text-sm font-medium text-gray-700">
                    No stations assigned yet
                  </p>
                  <p className="mt-1 text-xs text-gray-500">
                    Add stations using the panel on the right.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {assignedStations.map((assignment, index) => (
                    <div
                      key={assignment.id}
                      className="flex items-center justify-between gap-3 rounded-lg border border-gray-200 p-3"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-blue-100 text-sm font-semibold text-blue-700">
                          {index + 1}
                        </span>

                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-gray-900">
                            {getStation(assignment)?.name ?? "Unknown station"}
                          </p>

                          <p className="truncate text-xs text-gray-500">
                            {[
                                  getStation(assignment)?.brand,
                                  getStation(assignment)?.city,
                                  getStation(assignment)?.country,
                                ]
                                  .filter(Boolean)
                                  .join(" · ")}
                              
                          </p>
                        </div>
                      </div>

                     <div className="flex shrink-0 items-center gap-1">
                      <button
                        type="button"
                        onClick={() => handleMove(index, "up")}
                        disabled={isPending || index === 0}
                        aria-label="Move station up"
                        title="Move station up"
                        className="rounded-lg p-2 text-gray-600 transition hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-30"
                      >
                        <ArrowUp className="h-4 w-4" />
                      </button>

                      <button
                        type="button"
                        onClick={() => handleMove(index, "down")}
                        disabled={isPending || index === assignedStations.length - 1}
                        aria-label="Move station down"
                        title="Move station down"
                        className="rounded-lg p-2 text-gray-600 transition hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-30"
                      >
                        <ArrowDown className="h-4 w-4" />
                      </button>

                      <button
                        type="button"
                        onClick={() => handleRemove(assignment.station_id)}
                        disabled={isPending}
                        aria-label="Remove station"
                        title="Remove station"
                        className="rounded-lg p-2 text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* Available stations */}
            <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
              <div className="mb-4">
                <h2 className="font-semibold">Add stations</h2>
                <p className="mt-1 text-sm text-gray-500">
                  Search for a station to add to this corridor.
                </p>
              </div>

              <div className="relative mb-4">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />

                <input
                  type="search"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search name, city, brand or country..."
                  className="w-full rounded-lg border border-gray-300 py-2.5 pl-10 pr-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              <div className="max-h-[520px] space-y-2 overflow-y-auto">
                {availableStations.length === 0 ? (
                  <p className="rounded-lg bg-gray-50 p-6 text-center text-sm text-gray-500">
                    No available stations found.
                  </p>
                ) : (
                  availableStations.map((station) => (
                    <div
                      key={station.id}
                      className="flex items-center justify-between gap-3 rounded-lg border border-gray-200 p-3"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-gray-900">
                          {station.name}
                        </p>

                        <p className="truncate text-xs text-gray-500">
                          {[
                            station.brand,
                            station.city,
                            station.country,
                          ]
                            .filter(Boolean)
                            .join(" · ")}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleAdd(station.id)}
                        disabled={isPending}
                        aria-label="Add station"
                        title="Add station"
                        className="flex shrink-0 items-center gap-1 rounded-lg bg-blue-600 px-3 py-2 text-xs font-semibold text-white transition hover:bg-blue-700 disabled:opacity-50"
                      >
                        {isPending ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <Plus className="h-4 w-4" />
                        )}
                        Add
                      </button>
                    </div>
                  ))
                )}
              </div>
            </section>
          </div>
        </>
      )}
    </div>
  );
}
