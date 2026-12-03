"use client";

import "leaflet/dist/leaflet.css";
import type { Feature, FeatureCollection, Geometry } from "geojson";
import type { Layer, PathOptions } from "leaflet";
import { useEffect, useState } from "react";
import { GeoJSON, MapContainer } from "react-leaflet";
import type { CoverageDistrict } from "@/lib/types";
import { colorFor } from "./coverage-scale";
import { OsmTiles } from "./EventsMap";

type Props = {
  districts: CoverageDistrict[];
  selected: string | null;
  onSelect: (name: string) => void;
};

export default function CoverageMap({ districts, selected, onSelect }: Props) {
  const [shapes, setShapes] = useState<FeatureCollection | null>(null);

  useEffect(() => {
    let active = true;
    fetch("/geo/bd-districts.geojson")
      .then((res) => res.json())
      .then((data) => active && setShapes(data));
    return () => {
      active = false;
    };
  }, []);

  const counts = new Map(districts.map((d) => [d.name, d.count]));

  const style = (feature?: Feature<Geometry, { name: string }>): PathOptions => {
    const name = feature?.properties.name ?? "";
    const isSelected = name === selected;
    return {
      fillColor: colorFor(counts.get(name) ?? 0),
      fillOpacity: 0.85,
      color: isSelected ? "#1f2a23" : "#ffffff",
      weight: isSelected ? 3 : 1,
    };
  };

  const onEachFeature = (feature: Feature<Geometry, { name: string }>, layer: Layer) => {
    const name = feature.properties.name;
    const count = counts.get(name) ?? 0;
    layer.bindTooltip(`<strong>${name}</strong><br/>${count === 0 ? "No upcoming events" : `${count} upcoming event${count > 1 ? "s" : ""}`}`, {
      sticky: true,
    });
    layer.on("click", () => onSelect(name));
  };

  return (
    <MapContainer
      center={[23.7, 90.3]}
      zoom={7}
      minZoom={6}
      scrollWheelZoom={false}
      style={{ height: 620 }}
      className="z-0 w-full overflow-hidden rounded-2xl border bg-muted"
    >
      <OsmTiles />
      {shapes && (
        <GeoJSON
          key={`${selected}-${districts.map((d) => d.count).join("")}`}
          data={shapes}
          style={style as (feature?: Feature) => PathOptions}
          onEachFeature={onEachFeature as (feature: Feature, layer: Layer) => void}
        />
      )}
    </MapContainer>
  );
}
