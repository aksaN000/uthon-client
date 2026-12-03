"use client";

import { AlertTriangle, CheckCircle2, MapPin } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";
import { formatDate } from "@/lib/format";
import type { EventType, NearbyResult } from "@/lib/types";

type Props = {
  type?: EventType;
  customType?: string;
  lat: number;
  lng: number;
  date?: string;
  excludeId?: string;
};

export default function DuplicateWarning({ type, customType, lat, lng, date, excludeId }: Props) {
  const [result, setResult] = useState<NearbyResult | null>(null);
  const custom = type === "Other" ? (customType ?? "").trim() : "";
  const ready = Boolean(type && date && (type !== "Other" || custom.length >= 3));

  useEffect(() => {
    if (!type || !date || (type === "Other" && custom.length < 3)) return;
    let active = true;
    const timer = setTimeout(() => {
      const query = new URLSearchParams({ type, lat: String(lat), lng: String(lng), date });
      if (excludeId) query.set("exclude", excludeId);
      if (custom) query.set("customType", custom);
      apiFetch<NearbyResult>(`/events/nearby?${query}`)
        .then((data) => active && setResult(data))
        .catch(() => active && setResult(null));
    }, 400);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [type, custom, lat, lng, date, excludeId]);

  if (!ready || !result) return null;

  if (result.nearby.length === 0) {
    return (
      <div className="flex gap-3 rounded-2xl border border-leaf/40 bg-leaf/10 p-4">
        <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-leaf" />
        <div>
          <p className="font-semibold">No similar events nearby that week</p>
          <p className="text-sm text-muted-foreground">
            Nothing else of this type is planned within {result.radiusKm} km, {result.days} days either side. Good spot.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border-2 border-marigold bg-marigold/10 p-5">
      <p className="flex items-center gap-2 font-semibold">
        <AlertTriangle className="size-5 text-marigold" />
        {result.nearby.length} similar {result.nearby.length === 1 ? "event is" : "events are"} already planned within{" "}
        {result.radiusKm} km that week
      </p>
      <ul className="mt-3 space-y-2 text-sm">
        {result.nearby.map((event) => (
          <li key={event._id} className="flex flex-wrap items-baseline gap-x-2">
            <Link href={`/events/${event._id}`} target="_blank" className="font-medium underline-offset-2 hover:underline">
              {event.title}
            </Link>
            <span className="text-muted-foreground">
              {formatDate(event.eventDate)} · {((event.distanceMeters ?? 0) / 1000).toFixed(1)} km away
            </span>
          </li>
        ))}
      </ul>
      {result.suggestions.length > 0 && (
        <div className="mt-4 rounded-xl bg-card p-3">
          <p className="text-sm font-medium">Nearby districts with no {type} events planned:</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {result.suggestions.map((district) => (
              <span key={district.name} className="inline-flex items-center gap-1 rounded-full bg-secondary px-3 py-1 text-xs text-secondary-foreground">
                <MapPin className="size-3" /> {district.name} · {district.distanceKm} km
              </span>
            ))}
          </div>
        </div>
      )}
      <p className="mt-3 text-xs text-muted-foreground">
        You can still go ahead. Talking to these organisers, or choosing a less covered area, means more people get
        help.
      </p>
    </div>
  );
}
