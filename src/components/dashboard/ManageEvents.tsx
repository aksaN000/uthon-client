"use client";

import { CalendarPlus, Eye, FileWarning, Pencil, QrCode, Trash2, Users } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import { TypeBadge } from "@/components/events/EventBadges";
import EventImage from "@/components/events/EventImage";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { typeLabel } from "@/lib/event-types";
import { formatDateTime } from "@/lib/format";
import type { UthonEvent } from "@/lib/types";
import { sendJson } from "@/lib/use-api";
import { useNow } from "@/lib/use-now";
import { isRunningNow, reportDue, useDashboard } from "./DashboardData";

export default function ManageEvents() {
  const { mine: events, removeEvent } = useDashboard();
  const [tab, setTab] = useState("upcoming");
  const now = useNow();

  const remove = async (event: UthonEvent) => {
    try {
      await sendJson(`/events/${event._id}`, "DELETE");
      removeEvent(event._id);
      toast.success(`"${event.title}" was deleted`);
    } catch (error) {
      toast.error((error as Error).message);
    }
  };

  if (!events || now === null) {
    return (
      <div className="space-y-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-32 w-full rounded-2xl" />
        ))}
      </div>
    );
  }

  const endsAt = (e: UthonEvent) => new Date(e.eventDate).getTime() + e.durationHours * 3600e3;
  const upcoming = events.filter((e) => endsAt(e) >= now).reverse();
  const past = events.filter((e) => endsAt(e) < now);
  const shown = tab === "upcoming" ? upcoming : past;

  if (events.length === 0) {
    return (
      <div className="flex flex-col items-center rounded-2xl border border-dashed p-14 text-center">
        <CalendarPlus className="size-10 text-muted-foreground" />
        <p className="mt-4 text-lg font-medium">You haven&apos;t organised any events yet</p>
        <p className="mt-1 text-muted-foreground">Start one in your neighbourhood. It takes about two minutes.</p>
        <Button asChild className="mt-5">
          <Link href="/events/create">Create your first event</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Tabs value={tab} onValueChange={setTab}>
        <TabsList>
          <TabsTrigger value="upcoming">Upcoming ({upcoming.length})</TabsTrigger>
          <TabsTrigger value="past">Past ({past.length})</TabsTrigger>
        </TabsList>
      </Tabs>

      {shown.length === 0 && (
        <p className="rounded-2xl border border-dashed p-10 text-center text-muted-foreground">No {tab} events.</p>
      )}

      <ul className="space-y-4">
        {shown.map((event) => {
          const isPast = tab === "past";
          const onNow = isRunningNow(event, now);
          return (
            <li key={event._id} className="flex flex-col gap-4 rounded-2xl border bg-card p-4 shadow-sm sm:flex-row sm:items-center">
              <EventImage src={event.thumbnail} alt={event.title} type={event.type} sizes="200px" className="aspect-[16/10] w-full shrink-0 rounded-xl sm:w-44" />
              <div className="min-w-0 flex-1 space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <TypeBadge type={event.type} label={typeLabel(event)} />
                  {onNow && <Badge className="border-0 bg-leaf text-leaf-foreground">On now</Badge>}
                  {reportDue(event, now) && (
                    <Badge variant="outline" className="gap-1 border-marigold text-foreground">
                      <FileWarning className="size-3" /> Report pending
                    </Badge>
                  )}
                </div>
                <h3 className="truncate text-lg font-semibold">{event.title}</h3>
                <p className="text-sm text-muted-foreground">
                  {formatDateTime(event.eventDate)} · {event.location.area}, {event.location.district}
                </p>
                <p className="flex flex-wrap gap-x-4 text-sm">
                  <span>
                    <span className="font-semibold">{event.counts.going}</span>
                    {event.capacity ? ` / ${event.capacity}` : ""} going
                  </span>
                  {event.counts.waitlisted > 0 && <span>{event.counts.waitlisted} waitlisted</span>}
                  {isPast && <span className="text-leaf">{event.counts.attended} checked in</span>}
                </p>
              </div>
              <div className="flex flex-wrap gap-2 sm:flex-col">
                {onNow && (
                  <Button asChild size="sm" className="bg-leaf text-leaf-foreground hover:bg-leaf/90">
                    <Link href={`/dashboard/manage/${event._id}/check-in`}>
                      <QrCode /> Check-in
                    </Link>
                  </Button>
                )}
                <Button asChild size="sm">
                  <Link href={`/dashboard/manage/${event._id}`}>
                    <Users /> {isPast ? "Attendance & report" : "Attendees"}
                  </Link>
                </Button>
                <Button asChild size="sm" variant="outline">
                  <Link href={`/events/${event._id}`}>
                    <Eye /> View
                  </Link>
                </Button>
                {!isPast && (
                  <Button asChild size="sm" variant="outline">
                    <Link href={`/dashboard/manage/${event._id}/edit`}>
                      <Pencil /> Edit
                    </Link>
                  </Button>
                )}
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button size="sm" variant="ghost" className="text-destructive hover:text-destructive">
                      <Trash2 /> Delete
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Delete this event?</AlertDialogTitle>
                      <AlertDialogDescription>
                        &quot;{event.title}&quot; and its {event.counts.going + event.counts.waitlisted} sign-ups will be
                        removed for good. Volunteers will no longer see it.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Keep event</AlertDialogCancel>
                      <AlertDialogAction variant="destructive" onClick={() => remove(event)}>
                        Delete event
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
