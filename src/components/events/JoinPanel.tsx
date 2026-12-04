"use client";

import {
  Award,
  CalendarPlus,
  CheckCircle2,
  Hourglass,
  LayoutDashboard,
  Lock,
  MapPinned,
  QrCode,
  UserRoundX,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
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
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useSession } from "@/lib/auth-client";
import { formatDateTime } from "@/lib/format";
import { buildIcs, downloadIcs } from "@/lib/ics";
import type { UthonEvent, ViewerStatus } from "@/lib/types";
import { authedFetch, sendJson } from "@/lib/use-api";
import { useNow } from "@/lib/use-now";
import JoinDialog from "./JoinDialog";
import QrScanDialog from "./QrScanDialog";

function Panel({ children }: { children: React.ReactNode }) {
  return <div className="space-y-4 rounded-2xl border bg-card p-6 shadow-sm">{children}</div>;
}

export default function JoinPanel({ event }: { event: UthonEvent }) {
  const router = useRouter();
  const { data: session, isPending } = useSession();
  const [status, setStatus] = useState<ViewerStatus | null>(null);
  const [joinOpen, setJoinOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [version, setVersion] = useState(0);

  const now = useNow();
  const started = now !== null && new Date(event.eventDate).getTime() <= now;
  const ended = now !== null && new Date(event.eventDate).getTime() + event.durationHours * 3600e3 <= now;
  const full = event.capacity !== null && event.counts.going >= event.capacity;
  const start = new Date(event.eventDate).getTime();
  const checkInOpen = now !== null && now >= start - 2 * 3600e3 && now <= start + (event.durationHours + 3) * 3600e3;

  useEffect(() => {
    if (!session) return;
    let active = true;
    authedFetch<ViewerStatus>(`/events/${event._id}/me`)
      .then((data) => active && setStatus(data))
      .catch(() => active && setStatus(null));
    return () => {
      active = false;
    };
  }, [session, event._id, version]);

  const refresh = useCallback(() => {
    setVersion((v) => v + 1);
    router.refresh();
  }, [router]);

  const act = async (fn: () => Promise<{ message: string }>) => {
    setBusy(true);
    try {
      const { message } = await fn();
      toast.success(message);
      refresh();
    } catch (error) {
      toast.error((error as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const join = async (plan: { travel: string; leaveAt: string }) => {
    try {
      const result = await sendJson<{ message: string; status: string }>(`/events/${event._id}/join`, "POST", plan);
      toast.success(result.message);
      setJoinOpen(false);
      refresh();
    } catch (error) {
      toast.error((error as Error).message);
    }
  };

  const addToCalendar = () => {
    const ics = buildIcs(event, {
      meetingPoint: status?.meetingPoint,
      plan: status?.participant?.plan,
      url: window.location.href,
    });
    downloadIcs(`${event.title.replace(/[^a-z0-9]+/gi, "-").toLowerCase()}.ics`, ics);
    toast.success("Calendar invite downloaded. Open it to add reminders to your phone.");
  };

  if (isPending || now === null) return <Skeleton className="h-56 w-full rounded-2xl" />;

  if (started) {
    if (session && !status) return <Skeleton className="h-56 w-full rounded-2xl" />;
    const organiser = Boolean(status?.isOrganizer);
    const mine = status?.participant;
    const certificate = mine?.attended ? mine.certificateCode : null;
    const canScan = !organiser && mine?.status === "going" && !mine.attended && checkInOpen;

    let message: string;
    if (organiser) {
      message = !ended
        ? "Open the check-in screen so volunteers can scan in as they arrive."
        : event.report
          ? "Your impact report is published. Thank you for organising."
          : "Check the attendance list and publish your impact report so everyone can see what this event achieved.";
    } else if (certificate) {
      message = "You checked in. Your verified hours and certificate are ready.";
    } else if (canScan) {
      message = ended
        ? "Check-in is still open for a few hours. If you were there, scan the organiser's QR code now."
        : "Scan the QR code on the organiser's screen to check in.";
    } else if (ended) {
      message = event.report ? "The organiser has published what it achieved." : "Thank you to everyone who came.";
    } else {
      message = "Joining is closed. Browse other upcoming events to find your next one.";
    }

    return (
      <Panel>
        <p className="font-heading text-xl font-semibold">{ended ? "This event has ended" : "This event has started"}</p>
        <p className="text-sm text-muted-foreground">{message}</p>
        <div className="grid gap-2">
          {canScan && <QrScanDialog eventId={event._id} />}
          {organiser && (
            <Button asChild>
              <Link href={`/dashboard/manage/${event._id}`}>
                <LayoutDashboard /> Attendees and report
              </Link>
            </Button>
          )}
          {organiser && !ended && (
            <Button asChild variant="outline">
              <Link href={`/dashboard/manage/${event._id}/check-in`}>
                <QrCode /> Open check-in screen
              </Link>
            </Button>
          )}
          {certificate && (
            <Button asChild>
              <Link href={`/certificates/${certificate}`}>
                <Award /> View my certificate
              </Link>
            </Button>
          )}
          {!organiser && (
            <Button asChild variant="outline">
              <Link href="/events">Browse upcoming events</Link>
            </Button>
          )}
          {ended && (
            <Button asChild variant="outline">
              <Link href="/events/past">See other past events</Link>
            </Button>
          )}
        </div>
      </Panel>
    );
  }

  if (!session) {
    return (
      <Panel>
        <p className="font-heading text-xl font-semibold">{full ? "This event is full" : "Want to help?"}</p>
        <p className="text-sm text-muted-foreground">
          Log in to {full ? "join the waitlist" : "join"}. The exact meeting point is shared once you have a spot.
        </p>
        <Button asChild className="h-11 w-full">
          <Link href={`/login?redirect=/events/${event._id}`}>Log in to join</Link>
        </Button>
      </Panel>
    );
  }

  if (!status) return <Skeleton className="h-56 w-full rounded-2xl" />;

  if (status.isOrganizer) {
    return (
      <Panel>
        <p className="font-heading text-xl font-semibold">You&apos;re organising this</p>
        <p className="text-sm text-muted-foreground">
          {event.counts.going} going, {event.counts.waitlisted} on the waitlist.
        </p>
        <div className="grid gap-2">
          <Button asChild>
            <Link href={`/dashboard/manage/${event._id}`}>
              <LayoutDashboard /> Attendees and report
            </Link>
          </Button>
          <Button asChild variant="outline">
            <Link href={`/dashboard/manage/${event._id}/check-in`}>
              <QrCode /> Open check-in screen
            </Link>
          </Button>
        </div>
      </Panel>
    );
  }

  const participant = status.participant;
  const confirmOpen = now !== null && now >= new Date(status.confirmWindow.opensAt).getTime();

  if (participant?.status === "going") {
    return (
      <Panel>
        <p className="flex items-center gap-2 font-heading text-xl font-semibold text-leaf">
          <CheckCircle2 className="size-6" /> You&apos;re going
        </p>

        {status.meetingPoint && (
          <div className="rounded-xl bg-secondary p-4 text-secondary-foreground">
            <p className="flex items-center gap-2 text-sm font-semibold">
              <MapPinned className="size-4" /> Meeting point
            </p>
            <p className="mt-1">{status.meetingPoint}</p>
          </div>
        )}

        <p className="text-sm text-muted-foreground">
          Your plan: leave at <span className="font-medium text-foreground">{participant.plan.leaveAt}</span> by{" "}
          {participant.plan.travel.toLowerCase()}.
        </p>

        {checkInOpen && !participant.attended && (
          <div className="space-y-2">
            <p className="text-sm text-muted-foreground">Check-in is open. Scan the QR code on the organiser&apos;s screen when you arrive.</p>
            <QrScanDialog eventId={event._id} />
          </div>
        )}

        {confirmOpen && !participant.confirmedAt && (
          <div className="rounded-xl border-2 border-marigold bg-marigold/10 p-4">
            <p className="font-semibold">Still coming?</p>
            <p className="mt-1 text-sm text-muted-foreground">
              Please confirm by {formatDateTime(status.confirmWindow.releaseAt)}, or your spot goes to the waitlist.
            </p>
            <div className="mt-3 grid grid-cols-2 gap-2">
              <Button disabled={busy} onClick={() => act(() => sendJson(`/events/${event._id}/confirm`, "POST"))}>
                Yes, I&apos;m coming
              </Button>
              <Button
                variant="outline"
                disabled={busy}
                onClick={() => act(() => sendJson(`/events/${event._id}/join`, "DELETE"))}
              >
                Can&apos;t make it
              </Button>
            </div>
          </div>
        )}
        {participant.confirmedAt && (
          <p className="text-sm font-medium text-leaf">Confirmed. Thank you for letting the organiser know.</p>
        )}

        <Button variant="outline" className="w-full" onClick={addToCalendar}>
          <CalendarPlus /> Add to my calendar
        </Button>
        <LeaveButton busy={busy} label="Leave this event" onConfirm={() => act(() => sendJson(`/events/${event._id}/join`, "DELETE"))} />
      </Panel>
    );
  }

  if (participant?.status === "waitlisted") {
    return (
      <Panel>
        <p className="flex items-center gap-2 font-heading text-xl font-semibold">
          <Hourglass className="size-5 text-marigold" /> You&apos;re on the waitlist
        </p>
        <p className="text-sm text-muted-foreground">
          You are number <span className="font-semibold text-foreground">{participant.waitlistPosition}</span> in line. If
          someone drops out, you get their spot automatically.
        </p>
        <LeaveButton busy={busy} label="Leave the waitlist" onConfirm={() => act(() => sendJson(`/events/${event._id}/join`, "DELETE"))} />
      </Panel>
    );
  }

  return (
    <Panel>
      {participant?.status === "released" && (
        <p className="rounded-xl bg-muted p-3 text-sm">
          Your spot was released because it wasn&apos;t confirmed in time. You can join again if there is room.
        </p>
      )}
      <p className="font-heading text-xl font-semibold">{full ? "This event is full" : "Join this event"}</p>
      <p className="flex items-start gap-2 text-sm text-muted-foreground">
        <Lock className="mt-0.5 size-4 shrink-0" />
        {full
          ? "Join the waitlist and you'll get a spot automatically if someone drops out."
          : "The exact meeting point appears here as soon as you join."}
      </p>
      <Button className="h-11 w-full" onClick={() => setJoinOpen(true)}>
        {full ? "Join the waitlist" : "Join Event"}
      </Button>
      <JoinDialog open={joinOpen} onOpenChange={setJoinOpen} full={full} onSubmit={join} />
    </Panel>
  );
}

function LeaveButton({ busy, label, onConfirm }: { busy: boolean; label: string; onConfirm: () => void }) {
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button variant="ghost" className="w-full text-muted-foreground" disabled={busy}>
          <UserRoundX /> {label}
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Give up your spot?</AlertDialogTitle>
          <AlertDialogDescription>
            Your spot will go straight to the next person on the waitlist. You can join again later if there is room.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Keep my spot</AlertDialogCancel>
          <AlertDialogAction onClick={onConfirm}>Yes, leave</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
