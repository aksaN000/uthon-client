"use client";

import "leaflet/dist/leaflet.css";
import Link from "next/link";
import { CircleMarker, MapContainer, Popup, TileLayer } from "react-leaflet";
import { TYPE_META, typeLabel } from "@/lib/event-types";
import { formatDate } from "@/lib/format";
import type { UthonEvent } from "@/lib/types";

export const BD_CENTER: [number, number] = [23.75, 90.35];

export function OsmTiles() {
  return (
    <TileLayer
      attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
      url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
    />
  );
}

export default function EventsMap({ events, height = 560 }: { events: UthonEvent[]; height?: number }) {
  const single = events.length === 1 ? events[0].location.geo.coordinates : null;
  return (
    <MapContainer
      center={single ? [single[1], single[0]] : BD_CENTER}
      zoom={single ? 13 : 7}
      minZoom={6}
      scrollWheelZoom={false}
      style={{ height }}
      className="z-0 w-full overflow-hidden rounded-2xl border"
    >
      <OsmTiles />
      {events.map((event) => {
        const [lng, lat] = event.location.geo.coordinates;
        const color = TYPE_META[event.type].color;
        return (
          <CircleMarker
            key={event._id}
            center={[lat, lng]}
            radius={9}
            pathOptions={{ color: "#fff", weight: 2, fillColor: color, fillOpacity: 0.9 }}
          >
            <Popup>
              <div className="min-w-48 space-y-1">
                <p className="text-xs font-semibold" style={{ color }}>
                  {typeLabel(event)}
                </p>
                <p className="text-sm font-semibold leading-snug">{event.title}</p>
                <p className="text-xs text-gray-600">
                  {event.location.area}, {event.location.district} · {formatDate(event.eventDate)}
                </p>
                <Link href={`/events/${event._id}`} className="text-xs font-semibold text-[#c2502a]">
                  View event
                </Link>
              </div>
            </Popup>
          </CircleMarker>
        );
      })}
    </MapContainer>
  );
}
