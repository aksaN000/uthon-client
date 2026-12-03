"use client";

import "leaflet/dist/leaflet.css";
import L from "leaflet";
import { useEffect, useMemo } from "react";
import { MapContainer, Marker, useMap, useMapEvents } from "react-leaflet";
import { OsmTiles } from "./EventsMap";

const pin = L.divIcon({
  className: "",
  html: `<svg width="34" height="44" viewBox="0 0 34 44" xmlns="http://www.w3.org/2000/svg"><path d="M17 43s15-14.5 15-26A15 15 0 0 0 2 17c0 11.5 15 26 15 26z" fill="#c2502a" stroke="#fff" stroke-width="2.5"/><circle cx="17" cy="17" r="5.5" fill="#fff"/></svg>`,
  iconSize: [34, 44],
  iconAnchor: [17, 43],
});

type Point = { lat: number; lng: number };

function FollowCenter({ center }: { center: Point }) {
  const map = useMap();
  useEffect(() => {
    map.flyTo([center.lat, center.lng], Math.max(map.getZoom(), 12), { duration: 0.6 });
  }, [center.lat, center.lng, map]);
  return null;
}

function ClickToMove({ onChange }: { onChange: (point: Point) => void }) {
  useMapEvents({
    click: (e) => onChange({ lat: +e.latlng.lat.toFixed(5), lng: +e.latlng.lng.toFixed(5) }),
  });
  return null;
}

type Props = { value: Point; center: Point; onChange: (point: Point) => void };

export default function LocationPicker({ value, center, onChange }: Props) {
  const handlers = useMemo(
    () => ({
      dragend: (e: L.DragEndEvent) => {
        const { lat, lng } = (e.target as L.Marker).getLatLng();
        onChange({ lat: +lat.toFixed(5), lng: +lng.toFixed(5) });
      },
    }),
    [onChange],
  );

  return (
    <MapContainer
      center={[value.lat, value.lng]}
      zoom={12}
      scrollWheelZoom={false}
      style={{ height: 320 }}
      className="z-0 w-full overflow-hidden rounded-xl border"
    >
      <OsmTiles />
      <FollowCenter center={center} />
      <ClickToMove onChange={onChange} />
      <Marker position={[value.lat, value.lng]} icon={pin} draggable eventHandlers={handlers} />
    </MapContainer>
  );
}
