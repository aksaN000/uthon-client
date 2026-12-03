"use client";

import "leaflet/dist/leaflet.css";
import type { Feature, FeatureCollection, Geometry } from "geojson";
import type { Layer, PathOptions } from "leaflet";
import { useTheme } from "next-themes";
import { useEffect, useState } from "react";
import { GeoJSON, MapContainer } from "react-leaflet";
import type { CoverageDistrict } from "@/lib/types";
import { colorFor } from "./coverage-scale";

type Props = {
  districts: CoverageDistrict[];
  selected: string | null;
  onSelect: (name: string) => void;
};

export default function CoverageMap({ districts, selected, onSelect }: Props) {
  const [shapes, setShapes] = useState<FeatureCollection | null>(null);
  const dark = useTheme().resolvedTheme === "dark";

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
    const count = counts.get(name) ?? 0;
    return {
      fillColor: colorFor(count, dark),
      fillOpacity: count === 0 ? 0.7 : 0.9,
      color: isSelected ? (dark ? "#fbf7f1" : "#1f2a23") : dark ? "#55615a" : "#a8998a",
      weight: isSelected ? 3 : 0.8,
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
      bounds={[[20.6, 88.0], [26.7, 92.7]]}
      minZoom={6}
      scrollWheelZoom={false}
      style={{ height: 620 }}
      className="z-0 w-full overflow-hidden rounded-2xl border !bg-card"
    >
      {shapes && (
        <GeoJSON
          key={`${selected}-${dark}-${districts.map((d) => d.count).join("")}`}
          data={shapes}
          style={style as (feature?: Feature) => PathOptions}
          onEachFeature={onEachFeature as (feature: Feature, layer: Layer) => void}
        />
      )}
    </MapContainer>
  );
}
