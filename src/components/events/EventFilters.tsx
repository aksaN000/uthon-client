"use client";

import { LayoutGrid, Map, Search, X } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { DIVISIONS } from "@/lib/districts";
import { TYPE_META } from "@/lib/event-types";
import { EVENT_TYPES } from "@/lib/types";
import { cn } from "@/lib/utils";

const ALL = "all";

const UPCOMING_SORTS = [
  { value: "soonest", label: "Soonest first" },
  { value: "latest", label: "Latest first" },
  { value: "newest", label: "Newly added" },
];

export const PAST_SORTS = [
  { value: "recent", label: "Most recent" },
  { value: "oldest", label: "Oldest first" },
];

type Props = {
  sorts?: { value: string; label: string }[];
  showViewToggle?: boolean;
};

export default function EventFilters({ sorts = UPCOMING_SORTS, showViewToggle = true }: Props) {
  const defaultSort = sorts[0].value;
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [pending, startTransition] = useTransition();
  const [search, setSearch] = useState(params.get("search") ?? "");

  const update = (changes: Record<string, string | null>) => {
    const next = new URLSearchParams(params.toString());
    next.delete("limit");
    for (const [key, value] of Object.entries(changes)) {
      if (value === null || value === "" || value === ALL) next.delete(key);
      else next.set(key, value);
    }
    startTransition(() => router.replace(`${pathname}?${next.toString()}`, { scroll: false }));
  };

  const type = params.get("type");
  const view = params.get("view") === "map" ? "map" : "list";
  const hasFilters = ["search", "type", "division", "sort"].some((key) => params.get(key));

  return (
    <div className={cn("space-y-4 transition-opacity", pending && "opacity-60")}>
      <div className="flex flex-col gap-3 lg:flex-row">
        <form
          className="relative flex-1"
          onSubmit={(e) => {
            e.preventDefault();
            update({ search: search.trim() });
          }}
        >
          <Search className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by title, type, area or district"
            className="h-11 pl-10"
            aria-label="Search events"
          />
        </form>
        <div className="grid grid-cols-2 gap-3 sm:flex">
          <Select value={params.get("division") ?? ALL} onValueChange={(value) => update({ division: value })}>
            <SelectTrigger className="h-11 min-w-40" aria-label="Division">
              <SelectValue placeholder="All divisions" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={ALL}>All divisions</SelectItem>
              {DIVISIONS.map((division) => (
                <SelectItem key={division} value={division}>
                  {division}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={params.get("sort") ?? defaultSort} onValueChange={(value) => update({ sort: value === defaultSort ? null : value })}>
            <SelectTrigger className="h-11 min-w-40" aria-label="Sort">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {sorts.map((sort) => (
                <SelectItem key={sort.value} value={sort.value}>
                  {sort.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {showViewToggle && (
            <ToggleGroup
              type="single"
              variant="outline"
              value={view}
              onValueChange={(value) => value && update({ view: value === "map" ? "map" : null })}
              className="col-span-2 h-11"
            >
              <ToggleGroupItem value="list" aria-label="List view" className="h-11 px-4">
                <LayoutGrid /> List
              </ToggleGroupItem>
              <ToggleGroupItem value="map" aria-label="Map view" className="h-11 px-4">
                <Map /> Map
              </ToggleGroupItem>
            </ToggleGroup>
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {EVENT_TYPES.map((option) => {
          const { icon: Icon, color } = TYPE_META[option];
          const active = type === option;
          return (
            <button
              key={option}
              type="button"
              onClick={() => update({ type: active ? null : option })}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-sm transition",
                active ? "border-transparent text-white" : "bg-card hover:border-foreground/30",
              )}
              style={active ? { backgroundColor: color } : undefined}
              aria-pressed={active}
            >
              <Icon className="size-3.5" style={active ? undefined : { color }} /> {option}
            </button>
          );
        })}
        {hasFilters && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setSearch("");
              update({ search: null, type: null, division: null, sort: null });
            }}
          >
            <X /> Clear filters
          </Button>
        )}
      </div>
    </div>
  );
}
