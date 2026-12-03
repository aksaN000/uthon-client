import { DIVISIONS } from "./districts";
import { EVENT_TYPES } from "./types";

export type EventQueryParams = { search?: string; type?: string; division?: string; sort?: string; limit?: string };

export const UPCOMING_SORTS = [
  { value: "soonest", label: "Soonest first" },
  { value: "latest", label: "Latest first" },
  { value: "newest", label: "Newly added" },
];

export const PAST_SORTS = [
  { value: "recent", label: "Most recent" },
  { value: "oldest", label: "Oldest first" },
];

export const PAGE_SIZE = 24;
export const MAX_PAST = 120;

export function cleanEventQuery(params: EventQueryParams, sorts: readonly string[]) {
  const query = new URLSearchParams();
  const search = params.search?.trim().slice(0, 100);
  if (search) query.set("search", search);
  if (EVENT_TYPES.some((type) => type === params.type)) query.set("type", params.type!);
  if (DIVISIONS.some((division) => division === params.division)) query.set("division", params.division!);
  if (params.sort && sorts.includes(params.sort)) query.set("sort", params.sort);
  return query;
}

export function pastLimit(value?: string) {
  const limit = Number(value);
  if (!Number.isInteger(limit) || limit < PAGE_SIZE) return PAGE_SIZE;
  return Math.min(limit, MAX_PAST);
}
