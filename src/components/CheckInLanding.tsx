"use client";

import { Award, CheckCircle2, LayoutDashboard, QrCode, XCircle } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { sendJson } from "@/lib/use-api";

type Result =
  | { ok: true; message: string; certificateCode?: string; organiser?: boolean }
  | { ok: false; message: string };

export default function CheckInLanding({ eventId, token }: { eventId: string; token: string }) {
  const [result, setResult] = useState<Result | null>(null);
  const sent = useRef(false);

  useEffect(() => {
    if (sent.current) return;
    sent.current = true;
    sendJson<{ message: string; certificateCode?: string; organiser?: boolean }>(`/events/${eventId}/check-in`, "POST", { token })
      .then((data) => setResult({ ok: true, ...data }))
      .catch((error: Error) => setResult({ ok: false, message: error.message }));
  }, [eventId, token]);

  if (!result) {
    return (
      <div className="mx-auto max-w-md space-y-4 px-4 py-20 text-center">
        <Skeleton className="mx-auto size-20 rounded-full" />
        <Skeleton className="mx-auto h-8 w-2/3" />
        <p className="text-muted-foreground">Checking you in...</p>
      </div>
    );
  }

  if (result.ok && result.organiser) {
    return (
      <div className="mx-auto max-w-md px-4 py-20 text-center">
        <QrCode className="mx-auto size-20 text-primary" />
        <h1 className="mt-6 text-3xl font-semibold">{result.message}</h1>
        <p className="mt-3 text-muted-foreground">
          Organisers run check-in rather than scan in. Keep the check-in screen open so your volunteers can scan it as they
          arrive, and mark anyone who could not scan from the attendee list.
        </p>
        <div className="mt-8 grid gap-3">
          <Button asChild size="lg">
            <Link href={`/dashboard/manage/${eventId}/check-in`}>
              <QrCode /> Open check-in screen
            </Link>
          </Button>
          <Button asChild variant="outline" size="lg">
            <Link href={`/dashboard/manage/${eventId}`}>
              <LayoutDashboard /> Attendees and report
            </Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-md px-4 py-20 text-center">
      {result.ok ? (
        <>
          <CheckCircle2 className="mx-auto size-20 text-leaf" />
          <h1 className="mt-6 text-3xl font-semibold">{result.message}</h1>
          <p className="mt-3 text-muted-foreground">
            Your hours are now verified. Your certificate is ready whenever you need it.
          </p>
          <div className="mt-8 grid gap-3">
            {result.certificateCode && (
              <Button asChild size="lg">
                <Link href={`/certificates/${result.certificateCode}`}>
                  <Award /> View my certificate
                </Link>
              </Button>
            )}
            <Button asChild variant="outline" size="lg">
              <Link href={`/events/${eventId}`}>Back to the event</Link>
            </Button>
          </div>
        </>
      ) : (
        <>
          <XCircle className="mx-auto size-20 text-destructive" />
          <h1 className="mt-6 text-2xl font-semibold">Check-in didn&apos;t work</h1>
          <p className="mt-3 text-muted-foreground">{result.message}</p>
          <Button asChild variant="outline" className="mt-8">
            <Link href={`/events/${eventId}`}>Go to the event</Link>
          </Button>
        </>
      )}
    </div>
  );
}
