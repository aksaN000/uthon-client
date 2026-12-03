"use client";

import { Download, QrCode } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { apiFetch } from "@/lib/api";
import { formatDateTime } from "@/lib/format";
import type { Attendees, Participant, UthonEvent } from "@/lib/types";
import { authedFetch, sendJson } from "@/lib/use-api";
import { useNow } from "@/lib/use-now";
import ReportForm from "./ReportForm";

const STATUS_STYLE: Record<Participant["status"], string> = {
  going: "bg-leaf text-leaf-foreground",
  waitlisted: "bg-marigold text-[#2b211b]",
  cancelled: "bg-muted text-muted-foreground",
  released: "bg-muted text-muted-foreground",
};

function toCsv(data: Attendees) {
  const header = ["Name", "Email", "Status", "Travel", "Leaving at", "Confirmed", "Checked in", "Joined at"];
  const rows = data.attendees.map((p) => [
    p.user.name,
    p.user.email ?? "",
    p.status,
    p.plan.travel,
    p.plan.leaveAt,
    p.confirmedAt ? "yes" : "no",
    p.attended ? "yes" : "no",
    new Date(p.joinedAt).toISOString(),
  ]);
  return [header, ...rows].map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(",")).join("\n");
}

export default function EventAttendees({ id }: { id: string }) {
  const [data, setData] = useState<Attendees | null>(null);
  const [event, setEvent] = useState<UthonEvent | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [version, setVersion] = useState(0);
  const now = useNow();

  useEffect(() => {
    let active = true;
    Promise.all([authedFetch<Attendees>(`/events/${id}/attendees`), apiFetch<UthonEvent>(`/events/${id}`)])
      .then(([attendees, eventData]) => {
        if (!active) return;
        setData(attendees);
        setEvent(eventData);
      })
      .catch((err: Error) => active && setError(err.message));
    return () => {
      active = false;
    };
  }, [id, version]);

  const toggle = async (participant: Participant, attended: boolean) => {
    try {
      await sendJson(`/events/${id}/attendees/${participant._id}`, "PATCH", { attended });
      toast.success(`${participant.user.name} marked as ${attended ? "present" : "absent"}`);
      setVersion((v) => v + 1);
    } catch (err) {
      toast.error((err as Error).message);
    }
  };

  const exportCsv = () => {
    if (!data) return;
    const blob = new Blob([toCsv(data)], { type: "text/csv;charset=utf-8" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `${data.event.title.replace(/[^a-z0-9]+/gi, "-").toLowerCase()}-attendees.csv`;
    link.click();
    URL.revokeObjectURL(link.href);
  };

  if (error) {
    return (
      <div className="rounded-2xl border border-dashed p-10 text-center">
        <p className="text-lg font-medium">{error}</p>
        <Button asChild variant="outline" className="mt-4">
          <Link href="/dashboard/manage">Back to my events</Link>
        </Button>
      </div>
    );
  }

  if (!data || !event || now === null) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-24 w-full rounded-2xl" />
        <Skeleton className="h-72 w-full rounded-2xl" />
      </div>
    );
  }

  const start = new Date(data.event.eventDate).getTime();
  const canMark = now >= start - 2 * 3600e3;
  const started = now >= start;
  const checkInOpen = now >= start - 2 * 3600e3 && now <= start + (data.event.durationHours + 3) * 3600e3;

  const cards = [
    { label: "Going", value: data.summary.going },
    { label: "Waitlist", value: data.summary.waitlisted },
    { label: "Dropped or released", value: data.summary.cancelled },
    { label: "Checked in", value: data.summary.attended },
    { label: "No-show rate", value: data.summary.noShowRate === null ? "-" : `${data.summary.noShowRate}%` },
  ];

  return (
    <div className="space-y-10">
      <div className="flex flex-wrap items-center gap-3">
        <p className="text-muted-foreground">{formatDateTime(data.event.eventDate)}</p>
        <div className="ml-auto flex flex-wrap gap-2">
          {checkInOpen && (
            <Button asChild>
              <Link href={`/dashboard/manage/${id}/check-in`}>
                <QrCode /> Open check-in screen
              </Link>
            </Button>
          )}
          <Button variant="outline" onClick={exportCsv} disabled={data.attendees.length === 0}>
            <Download /> Export CSV
          </Button>
        </div>
      </div>

      <dl className="grid grid-cols-2 gap-3 sm:grid-cols-5">
        {cards.map((card) => (
          <div key={card.label} className="rounded-2xl border bg-card p-4">
            <dt className="text-xs text-muted-foreground">{card.label}</dt>
            <dd className="mt-1 font-heading text-3xl font-semibold">{card.value}</dd>
          </div>
        ))}
      </dl>
      {data.summary.noShowRate !== null && (
        <p className="-mt-6 text-sm text-muted-foreground">
          For comparison, free small events typically lose about a third of sign-ups.
        </p>
      )}

      <section>
        <h2 className="text-2xl font-semibold">Volunteers</h2>
        {data.attendees.length === 0 ? (
          <p className="mt-4 rounded-2xl border border-dashed p-8 text-center text-muted-foreground">Nobody has joined yet.</p>
        ) : (
          <div className="mt-4 overflow-hidden rounded-2xl border bg-card">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="hidden md:table-cell">Plan</TableHead>
                  <TableHead className="hidden sm:table-cell">Confirmed</TableHead>
                  <TableHead className="text-right">Present</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.attendees.map((p) => (
                  <TableRow key={p._id}>
                    <TableCell>
                      <p className="font-medium">{p.user.name}</p>
                      <p className="text-xs text-muted-foreground">{p.user.email}</p>
                    </TableCell>
                    <TableCell>
                      <Badge className={`border-0 capitalize ${STATUS_STYLE[p.status]}`}>{p.status}</Badge>
                    </TableCell>
                    <TableCell className="hidden text-sm text-muted-foreground md:table-cell">
                      {p.plan.travel}, leaves {p.plan.leaveAt}
                    </TableCell>
                    <TableCell className="hidden text-sm sm:table-cell">{p.confirmedAt ? "Yes" : "-"}</TableCell>
                    <TableCell className="text-right">
                      {p.status === "going" ? (
                        <Switch
                          checked={p.attended}
                          disabled={!canMark}
                          onCheckedChange={(checked) => toggle(p, checked)}
                          aria-label={`Mark ${p.user.name} present`}
                        />
                      ) : (
                        <span className="text-xs text-muted-foreground">-</span>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
        {!canMark && (
          <p className="mt-3 text-sm text-muted-foreground">
            Attendance opens 2 hours before the event. Volunteers can also check themselves in by scanning your QR code.
          </p>
        )}
      </section>

      <section>
        <h2 className="text-2xl font-semibold">Impact report</h2>
        <p className="mt-1 text-muted-foreground">
          Share what the event achieved. It appears on the event page and builds trust in your group.
        </p>
        <div className="mt-6 rounded-2xl border bg-card p-6">
          {started ? (
            <ReportForm eventId={id} report={event.report} onSaved={() => setVersion((v) => v + 1)} />
          ) : (
            <p className="text-muted-foreground">You can publish the report once the event has started.</p>
          )}
        </div>
      </section>
    </div>
  );
}
