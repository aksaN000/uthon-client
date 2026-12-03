"use client";

import { LayoutGrid, Map, Search, X } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { DIVISIONS } from "@/lib/districts";
import { UPCOMING_SORTS } from "@/lib/event-query";
import { TYPE_META } from "@/lib/event-types";
import { EVENT_TYPES } from "@/lib/types";
import { cn } from "@/lib/utils";

const ALL = "all";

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

  const type = EVENT_TYPES.find((option) => option === params.get("type"));
  const division = DIVISIONS.find((option) => option === params.get("division"));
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
          <Select value={type ?? ALL} onValueChange={(value) => update({ type: value })}>
            <SelectTrigger className="w-full data-[size=default]:h-11 sm:w-52" aria-label="Event type">
              <SelectValue placeholder="All types" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={ALL}>All types</SelectItem>
              {EVENT_TYPES.map((option) => {
                const { icon: Icon, color } = TYPE_META[option];
                return (
                  <SelectItem key={option} value={option}>
                    <Icon style={{ color }} /> {option}
                  </SelectItem>
                );
              })}
            </SelectContent>
          </Select>
          <Select value={division ?? ALL} onValueChange={(value) => update({ division: value })}>
            <SelectTrigger className="w-full data-[size=default]:h-11 sm:w-44" aria-label="Division">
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
            <SelectTrigger className="w-full data-[size=default]:h-11 sm:w-44" aria-label="Sort">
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
              className="h-11"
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

      {hasFilters && (
        <div className="flex justify-end">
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
        </div>
      )}
    </div>
  );
}
