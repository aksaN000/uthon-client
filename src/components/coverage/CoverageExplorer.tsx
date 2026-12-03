"use client";

import { ArrowRight, MapPinOff, TrendingUp } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { CoverageMap } from "@/components/map";
import { SCALE } from "@/components/map/coverage-scale";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { apiFetch } from "@/lib/api";
import { type Coverage, EVENT_TYPES } from "@/lib/types";

const ALL = "all";
const WINDOWS = [
  { value: "30", label: "Next 30 days" },
  { value: "90", label: "Next 3 months" },
  { value: ALL, label: "All upcoming" },
];

export default function CoverageExplorer() {
  const [type, setType] = useState<string>("Winter Clothes");
  const [days, setDays] = useState<string>(ALL);
  const [data, setData] = useState<Coverage | null>(null);
  const [selected, setSelected] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const query = new URLSearchParams();
    if (type !== ALL) query.set("type", type);
    if (days !== ALL) query.set("days", days);
    apiFetch<Coverage>(`/coverage?${query}`)
      .then((result) => active && setData(result))
      .catch(() => active && setData(null));
    return () => {
      active = false;
    };
  }, [type, days]);

  const typeLabel = type === ALL ? "community" : type.toLowerCase();
  const busiest = data ? [...data.districts].filter((d) => d.count > 0).sort((a, b) => b.count - a.count).slice(0, 5) : [];
  const empty = data ? data.districts.filter((d) => d.count === 0) : [];
  const picked = data?.districts.find((d) => d.name === selected) ?? null;

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-3 sm:flex-row">
        <Select value={type} onValueChange={(value) => { setType(value); setSelected(null); }}>
          <SelectTrigger className="w-full data-[size=default]:h-11 sm:w-64" aria-label="Event type">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL}>All event types</SelectItem>
            {EVENT_TYPES.map((option) => (
              <SelectItem key={option} value={option}>
                {option}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={days} onValueChange={setDays}>
          <SelectTrigger className="w-full data-[size=default]:h-11 sm:w-52" aria-label="Time window">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {WINDOWS.map((w) => (
              <SelectItem key={w.value} value={w.value}>
                {w.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {!data ? (
        <Skeleton className="h-28 w-full rounded-2xl" />
      ) : (
        <div className="grid gap-4 sm:grid-cols-3">
          <Headline value={`${data.summary.top3Share}%`} label={`of upcoming ${typeLabel} events are in the 3 busiest districts`} />
          <Headline value={String(data.summary.districtsCovered)} label="districts have at least one event planned" />
          <Headline value={String(data.summary.districtsUncovered)} label="districts have nothing planned yet" tone="warn" />
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        <div className="space-y-3">
          {data ? <CoverageMap districts={data.districts} selected={selected} onSelect={setSelected} /> : <Skeleton className="h-[620px] w-full rounded-2xl" />}
          <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
            <span>Upcoming events per district:</span>
            {SCALE.map((step, i) => (
              <span key={step.label} className="inline-flex items-center gap-1.5">
                <span className="size-3 rounded-sm border" style={{ backgroundColor: `var(--coverage-${i})` }} /> {step.label}
              </span>
            ))}
          </div>
        </div>

        <aside className="space-y-6">
          {picked && (
            <div className="rounded-2xl border-2 border-primary/40 bg-card p-5">
              <p className="text-xs font-semibold uppercase tracking-widest text-primary">{picked.division} division</p>
              <h3 className="mt-1 text-2xl font-semibold">{picked.name}</h3>
              {picked.count === 0 ? (
                <p className="mt-2 text-muted-foreground">No upcoming {typeLabel} events. Help is needed here.</p>
              ) : (
                <ul className="mt-3 space-y-1.5 text-sm">
                  {Object.entries(picked.byType).map(([name, count]) => (
                    <li key={name} className="flex justify-between">
                      <span>{name}</span>
                      <span className="font-semibold">{count}</span>
                    </li>
                  ))}
                </ul>
              )}
              <div className="mt-4 grid gap-2">
                {picked.count > 0 && (
                  <Button asChild variant="outline" size="sm">
                    <Link href={`/events?search=${encodeURIComponent(picked.name)}${type !== ALL ? `&type=${encodeURIComponent(type)}` : ""}`}>
                      See events in {picked.name}
                    </Link>
                  </Button>
                )}
                <Button asChild size="sm">
                  <Link href="/events/create">Organise an event here</Link>
                </Button>
              </div>
            </div>
          )}

          <div className="rounded-2xl border bg-card p-5">
            <p className="flex items-center gap-2 font-semibold">
              <TrendingUp className="size-4 text-primary" /> Busiest districts
            </p>
            {busiest.length === 0 ? (
              <p className="mt-2 text-sm text-muted-foreground">Nothing planned yet.</p>
            ) : (
              <ol className="mt-3 space-y-2 text-sm">
                {busiest.map((d, i) => (
                  <li key={d.name}>
                    <button type="button" onClick={() => setSelected(d.name)} className="flex w-full justify-between hover:text-primary">
                      <span>
                        {i + 1}. {d.name}
                      </span>
                      <span className="font-semibold">{d.count}</span>
                    </button>
                  </li>
                ))}
              </ol>
            )}
          </div>

          <div className="rounded-2xl border bg-card p-5">
            <p className="flex items-center gap-2 font-semibold">
              <MapPinOff className="size-4 text-marigold" /> No {typeLabel} events planned
            </p>
            <p className="mt-1 text-xs text-muted-foreground">{empty.length} districts. Click one on the map to start something there.</p>
            <div className="mt-3 flex max-h-56 flex-wrap gap-1.5 overflow-y-auto">
              {empty.map((d) => (
                <button
                  key={d.name}
                  type="button"
                  onClick={() => setSelected(d.name)}
                  className="rounded-full bg-muted px-2.5 py-1 text-xs hover:bg-accent"
                >
                  {d.name}
                </button>
              ))}
            </div>
          </div>

          {type !== ALL && (
            <Link href={`/events?type=${encodeURIComponent(type)}&view=map`} className="flex items-center gap-1 text-sm font-semibold text-primary hover:underline">
              See every {typeLabel} event on the map <ArrowRight className="size-4" />
            </Link>
          )}
        </aside>
      </div>
    </div>
  );
}

function Headline({ value, label, tone }: { value: string; label: string; tone?: "warn" }) {
  return (
    <div className="rounded-2xl border bg-card p-5">
      <p className={`font-heading text-4xl font-semibold ${tone === "warn" ? "text-marigold" : "text-primary"}`}>{value}</p>
      <p className="mt-1 text-sm text-muted-foreground">{label}</p>
    </div>
  );
}
