"use client";

import { Award, CalendarSearch, CalendarPlus, MapPinned } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import { CountdownBadge, TypeBadge } from "@/components/events/EventBadges";
import EventImage from "@/components/events/EventImage";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { typeLabel } from "@/lib/event-types";
import { formatDateTime } from "@/lib/format";
import { buildIcs, downloadIcs } from "@/lib/ics";
import type { JoinedItem } from "@/lib/types";
import { sendJson } from "@/lib/use-api";
import { useNow } from "@/lib/use-now";
import { needsConfirm, useDashboard } from "./DashboardData";

function statusBadge(item: JoinedItem, past: boolean) {
  if (past) {
    return item.attended ? (
      <Badge className="border-0 bg-leaf text-leaf-foreground">Attended</Badge>
    ) : (
      <Badge variant="outline">Not checked in</Badge>
    );
  }
  if (item.status === "going") return <Badge className="border-0 bg-leaf text-leaf-foreground">Going</Badge>;
  if (item.status === "waitlisted") return <Badge className="border-0 bg-marigold text-[#2b211b]">Waitlisted</Badge>;
  return <Badge variant="outline">Spot released</Badge>;
}

export default function JoinedEvents() {
  const { joined: items, refresh } = useDashboard();
  const [tab, setTab] = useState("upcoming");
  const now = useNow();

  const confirm = async (item: JoinedItem) => {
    try {
      const { message } = await sendJson<{ message: string }>(`/events/${item.event._id}/confirm`, "POST");
      toast.success(message);
      refresh();
    } catch (error) {
      toast.error((error as Error).message);
    }
  };

  if (!items || now === null) {
    return (
      <div className="space-y-4">
        {Array.from({ length: 3 }).map((_, i) => (
          <Skeleton key={i} className="h-36 w-full rounded-2xl" />
        ))}
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center rounded-2xl border border-dashed p-14 text-center">
        <CalendarSearch className="size-10 text-muted-foreground" />
        <p className="mt-4 text-lg font-medium">You haven&apos;t joined any events yet</p>
        <p className="mt-1 text-muted-foreground">Find something near you this week.</p>
        <Button asChild className="mt-5">
          <Link href="/events">Browse upcoming events</Link>
        </Button>
      </div>
    );
  }

  const upcoming = items
    .filter((item) => new Date(item.event.eventDate).getTime() >= now)
    .sort((a, b) => a.event.eventDate.localeCompare(b.event.eventDate));
  const finished = items.filter((item) => new Date(item.event.eventDate).getTime() < now);
  const shown = tab === "upcoming" ? upcoming : finished;

  return (
    <div className="space-y-6">
      <Tabs value={tab} onValueChange={setTab}>
        <TabsList>
          <TabsTrigger value="upcoming">Upcoming ({upcoming.length})</TabsTrigger>
          <TabsTrigger value="past">Past ({finished.length})</TabsTrigger>
        </TabsList>
      </Tabs>

      {shown.length === 0 && (
        <p className="rounded-2xl border border-dashed p-10 text-center text-muted-foreground">
          {tab === "upcoming" ? "Nothing coming up. Find an event near you." : "No past events yet."}
        </p>
      )}

      <ul className="space-y-4">
        {shown.map((item) => {
          const past = tab === "past";
          const confirmNeeded = needsConfirm(item, now);
          return (
            <li key={item._id} className="flex flex-col gap-4 rounded-2xl border bg-card p-4 shadow-sm sm:flex-row">
              <Link href={`/events/${item.event._id}`} className="shrink-0">
                <EventImage
                  src={item.event.thumbnail}
                  alt={item.event.title}
                  type={item.event.type}
                  sizes="200px"
                  className="aspect-[16/10] w-full rounded-xl sm:w-48"
                />
              </Link>
              <div className="min-w-0 flex-1 space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <TypeBadge type={item.event.type} label={typeLabel(item.event)} />
                  {statusBadge(item, past)}
                  {!past && <CountdownBadge date={item.event.eventDate} hours={item.event.durationHours} className="border" />}
                </div>
                <Link href={`/events/${item.event._id}`} className="block truncate text-lg font-semibold hover:underline">
                  {item.event.title}
                </Link>
                <p className="text-sm text-muted-foreground">
                  {formatDateTime(item.event.eventDate)} · {item.event.location.area}, {item.event.location.district}
                </p>
                {!past && item.status === "going" && item.event.location.meetingPoint && (
                  <p className="flex items-center gap-1.5 text-sm">
                    <MapPinned className="size-4 text-primary" /> {item.event.location.meetingPoint}
                  </p>
                )}
                {confirmNeeded && (
                  <div className="flex flex-wrap items-center gap-3 rounded-xl border-2 border-marigold bg-marigold/10 p-3">
                    <p className="text-sm font-medium">Still coming? Please confirm so your spot isn&apos;t released.</p>
                    <Button size="sm" onClick={() => confirm(item)}>
                      Yes, I&apos;m coming
                    </Button>
                  </div>
                )}
              </div>
              <div className="flex flex-wrap gap-2 sm:flex-col">
                {past && item.attended && item.certificateCode && (
                  <Button asChild size="sm">
                    <Link href={`/certificates/${item.certificateCode}`}>
                      <Award /> Certificate
                    </Link>
                  </Button>
                )}
                {!past && item.status === "going" && (
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      downloadIcs(
                        "uthon-event.ics",
                        buildIcs(item.event, {
                          meetingPoint: item.event.location.meetingPoint,
                          plan: item.plan,
                          url: `${window.location.origin}/events/${item.event._id}`,
                        }),
                      );
                      toast.success("Calendar invite downloaded");
                    }}
                  >
                    <CalendarPlus /> Calendar
                  </Button>
                )}
                <Button asChild size="sm" variant="outline">
                  <Link href={`/events/${item.event._id}`}>View Event</Link>
                </Button>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
