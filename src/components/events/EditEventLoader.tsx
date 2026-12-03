"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { apiFetch } from "@/lib/api";
import type { UthonEvent, ViewerStatus } from "@/lib/types";
import { authedFetch } from "@/lib/use-api";
import EventForm from "./EventForm";

type State = { status: "loading" } | { status: "ready"; event: UthonEvent } | { status: "error"; message: string };

export default function EditEventLoader({ id }: { id: string }) {
  const [state, setState] = useState<State>({ status: "loading" });

  useEffect(() => {
    let active = true;
    Promise.all([apiFetch<UthonEvent>(`/events/${id}`), authedFetch<ViewerStatus>(`/events/${id}/me`)])
      .then(([event, viewer]) => {
        if (!active) return;
        if (!viewer.isOrganizer) {
          setState({ status: "error", message: "Only the organiser of this event can edit it." });
          return;
        }
        setState({
          status: "ready",
          event: { ...event, location: { ...event.location, meetingPoint: viewer.meetingPoint ?? "" } },
        });
      })
      .catch((error: Error) => active && setState({ status: "error", message: error.message }));
    return () => {
      active = false;
    };
  }, [id]);

  if (state.status === "loading") {
    return (
      <div className="space-y-6">
        <Skeleton className="h-11 w-full" />
        <Skeleton className="h-11 w-1/2" />
        <Skeleton className="h-32 w-full" />
        <Skeleton className="h-80 w-full" />
      </div>
    );
  }

  if (state.status === "error") {
    return (
      <div className="py-10 text-center">
        <p className="text-lg font-medium">{state.message}</p>
        <Button asChild className="mt-4" variant="outline">
          <Link href="/dashboard/manage">Back to my events</Link>
        </Button>
      </div>
    );
  }

  return <EventForm event={state.event} />;
}
