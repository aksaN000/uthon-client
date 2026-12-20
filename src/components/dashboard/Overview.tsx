"use client";

import {
  Award,
  CalendarCheck,
  CalendarPlus,
  CalendarSearch,
  CheckCircle2,
  Clock,
  FileText,
  Hourglass,
  QrCode,
  ShieldCheck,
  Users,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { SpotsBar } from "@/components/events/EventBadges";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useSession } from "@/lib/auth-client";
import { TYPE_META } from "@/lib/event-types";
import { formatDate, formatTime, hoursLabel } from "@/lib/format";
import type { Impact, UthonEvent } from "@/lib/types";
import { authedFetch, sendJson } from "@/lib/use-api";
import { useNow } from "@/lib/use-now";
import { useAttention, useDashboard } from "./DashboardData";
import DashboardSkeleton from "./DashboardSkeleton";

const TZ = "Asia/Dhaka";

function greeting(now: number) {
  const hour = Number(new Intl.DateTimeFormat("en-GB", { timeZone: TZ, hour: "numeric", hour12: false }).format(now));
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

function DateTile({ date }: { date: string }) {
  const part = (options: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("en-GB", { timeZone: TZ, ...options }).format(new Date(date));
  return (
    <div className="grid w-14 shrink-0 place-items-center rounded-xl border bg-background py-1.5 text-center">
      <span className="text-[0.65rem] font-semibold uppercase tracking-wider text-primary">{part({ month: "short" })}</span>
      <span className="font-heading text-2xl leading-none font-semibold">{part({ day: "numeric" })}</span>
      <span className="text-[0.65rem] text-muted-foreground">{part({ weekday: "short" })}</span>
    </div>
  );
}

function Kpi({ icon: Icon, value, label, note }: { icon: LucideIcon; value: string; label: string; note: string }) {
  return (
    <div className="rounded-2xl border bg-card p-5">
      <div className="flex items-center justify-between text-muted-foreground">
        <p className="text-sm font-medium">{label}</p>
        <Icon className="size-4" />
      </div>
      <p className="mt-2 font-heading text-3xl font-semibold">{value}</p>
      <p className="mt-1 text-xs text-muted-foreground">{note}</p>
    </div>
  );
}

function AttentionRow({ icon: Icon, tone, title, detail, action }: {
  icon: LucideIcon;
  tone: string;
  title: string;
  detail: string;
  action: React.ReactNode;
}) {
  return (
    <li className="flex flex-col gap-3 py-3.5 sm:flex-row sm:items-center">
      <span className={`grid size-9 shrink-0 place-items-center rounded-full ${tone}`}>
        <Icon className="size-4" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate font-medium">{title}</p>
        <p className="text-sm text-muted-foreground">{detail}</p>
      </div>
      {action}
    </li>
  );
}

function EventLine({ event, children, href }: { event: UthonEvent; children?: React.ReactNode; href: string }) {
  const meta = TYPE_META[event.type] ?? TYPE_META.Other;
  return (
    <li>
      <Link href={href} className="flex gap-4 rounded-xl p-2 transition-colors hover:bg-muted/60">
        <DateTile date={event.eventDate} />
        <div className="min-w-0 flex-1 space-y-1">
          <p className="truncate font-medium">{event.title}</p>
          <p className="flex items-center gap-1.5 truncate text-sm text-muted-foreground">
            <meta.icon className="size-3.5 shrink-0" style={{ color: meta.color }} />
            {formatTime(event.eventDate)} · {event.location.area}, {event.location.district}
          </p>
          {children}
        </div>
      </Link>
    </li>
  );
}

function Panel({ title, link, children }: { title: string; link: { href: string; label: string }; children: React.ReactNode }) {
  return (
    <section className="rounded-2xl border bg-card p-5">
      <div className="mb-3 flex items-center justify-between gap-3">
        <h2 className="text-lg font-semibold">{title}</h2>
        <Link href={link.href} className="text-sm font-medium text-primary hover:underline">
          {link.label}
        </Link>
      </div>
      {children}
    </section>
  );
}

function Empty({ text, href, label }: { text: string; href: string; label: string }) {
  return (
    <div className="rounded-xl border border-dashed p-6 text-center">
      <p className="text-sm text-muted-foreground">{text}</p>
      <Button asChild size="sm" variant="outline" className="mt-3">
        <Link href={href}>{label}</Link>
      </Button>
    </div>
  );
}

export default function Overview() {
  const { data: session } = useSession();
  const { joined, mine, refresh } = useDashboard();
  const attention = useAttention();
  const now = useNow();
  const [impact, setImpact] = useState<Impact | null>(null);

  useEffect(() => {
    let active = true;
    authedFetch<Impact>("/me/impact")
      .then((data) => active && setImpact(data))
      .catch(() => active && setImpact(null));
    return () => {
      active = false;
    };
  }, []);

  if (!joined || !mine || !attention || now === null) return <DashboardSkeleton />;

  const confirm = async (eventId: string) => {
    try {
      const { message } = await sendJson<{ message: string }>(`/events/${eventId}/confirm`, "POST");
      toast.success(message);
      refresh();
    } catch (error) {
      toast.error((error as Error).message);
    }
  };

  const upcomingJoined = joined
    .filter((item) => new Date(item.event.eventDate).getTime() > now && (item.status === "going" || item.status === "waitlisted"))
    .sort((a, b) => a.event.eventDate.localeCompare(b.event.eventDate));
  const waitlisted = upcomingJoined.filter((item) => item.status === "waitlisted");
  const upcomingMine = mine
    .filter((event) => new Date(event.eventDate).getTime() > now)
    .sort((a, b) => a.eventDate.localeCompare(b.eventDate));
  const signUps = upcomingMine.reduce((sum, event) => sum + event.counts.going, 0);
  const pastMine = mine.filter((event) => new Date(event.eventDate).getTime() < now);
  const pastGoing = pastMine.reduce((sum, event) => sum + event.counts.going, 0);
  const pastAttended = pastMine.reduce((sum, event) => sum + event.counts.attended, 0);
  const attendanceRate = pastGoing ? Math.round((pastAttended / pastGoing) * 100) : null;

  const attentionCount = attention.toConfirm.length + attention.checkInNow.length + attention.reports.length + waitlisted.length;
  const firstName = session?.user.name.split(" ")[0] ?? "there";

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm text-muted-foreground">{formatDate(new Date(now), { year: undefined, weekday: "long" })}</p>
          <h1 className="mt-1 text-3xl font-semibold sm:text-4xl">
            {greeting(now)}, {firstName}
          </h1>
        </div>
        <div className="flex gap-2">
          <Button asChild variant="outline" className="rounded-full">
            <Link href="/events">
              <CalendarSearch /> Find an event
            </Link>
          </Button>
          <Button asChild className="rounded-full">
            <Link href="/events/create">
              <CalendarPlus /> New event
            </Link>
          </Button>
        </div>
      </div>

      <section className="rounded-2xl border bg-card p-5">
        <h2 className="text-lg font-semibold">Needs you</h2>
        {attentionCount === 0 ? (
          <p className="mt-2 flex items-center gap-2 text-sm text-muted-foreground">
            <CheckCircle2 className="size-4 text-leaf" /> All clear. Nothing is waiting on you right now.
          </p>
        ) : (
          <ul className="mt-1 divide-y">
            {attention.checkInNow.map((event) => (
              <AttentionRow
                key={`in-${event._id}`}
                icon={QrCode}
                tone="bg-leaf/15 text-leaf"
                title={event.title}
                detail={`Starts ${formatTime(event.eventDate)}. Open check-in when volunteers arrive.`}
                action={
                  <Button asChild size="sm">
                    <Link href={`/dashboard/manage/${event._id}/check-in`}>Open check-in</Link>
                  </Button>
                }
              />
            ))}
            {attention.toConfirm.map((item) => (
              <AttentionRow
                key={`confirm-${item._id}`}
                icon={CalendarCheck}
                tone="bg-marigold/20 text-[#8a5a12] dark:text-marigold"
                title={item.event.title}
                detail={`${formatDate(item.event.eventDate, { year: undefined })}, ${formatTime(item.event.eventDate)}. Confirm so your spot is kept.`}
                action={
                  <Button size="sm" onClick={() => confirm(item.event._id)}>
                    Yes, I&apos;m coming
                  </Button>
                }
              />
            ))}
            {attention.reports.map((event) => (
              <AttentionRow
                key={`report-${event._id}`}
                icon={FileText}
                tone="bg-primary/12 text-primary"
                title={event.title}
                detail={`Ended ${formatDate(event.eventDate, { year: undefined })}. Publish a short report so people see what happened.`}
                action={
                  <Button asChild size="sm" variant="outline">
                    <Link href={`/dashboard/manage/${event._id}`}>Write report</Link>
                  </Button>
                }
              />
            ))}
            {waitlisted.map((item) => (
              <AttentionRow
                key={`wait-${item._id}`}
                icon={Hourglass}
                tone="bg-muted text-muted-foreground"
                title={item.event.title}
                detail={`You are ${item.waitlistPosition ? `number ${item.waitlistPosition}` : "on"} the waitlist. We move you up when a spot opens.`}
                action={
                  <Button asChild size="sm" variant="ghost">
                    <Link href={`/events/${item.event._id}`}>View</Link>
                  </Button>
                }
              />
            ))}
          </ul>
        )}
      </section>

      <section className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        <Kpi
          icon={Clock}
          label="Verified service"
          value={impact ? hoursLabel(impact.verifiedHours) : "..."}
          note="Counted from check-ins"
        />
        <Kpi
          icon={ShieldCheck}
          label="Certificates"
          value={impact ? String(impact.certificates.length) : "..."}
          note={impact ? `${impact.eventsAttended} attended, ${impact.eventsOrganised} organised` : "Loading"}
        />
        <Kpi
          icon={Users}
          label="Sign-ups for you"
          value={String(signUps)}
          note={`Across ${upcomingMine.length} upcoming ${upcomingMine.length === 1 ? "event" : "events"}`}
        />
        <Kpi
          icon={CheckCircle2}
          label="Show-up rate"
          value={attendanceRate === null ? "None yet" : `${attendanceRate}%`}
          note={attendanceRate === null ? "After your first event ends" : `${pastAttended} checked in at your past events`}
        />
      </section>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Panel title="Your next events" link={{ href: "/dashboard/joined", label: "All joined" }}>
          {upcomingJoined.length === 0 ? (
            <Empty text="You have nothing coming up." href="/events" label="Find an event" />
          ) : (
            <ul className="space-y-1">
              {upcomingJoined.slice(0, 3).map((item) => (
                <EventLine key={item._id} event={item.event} href={`/events/${item.event._id}`}>
                  {item.status === "waitlisted" && <p className="text-xs font-medium text-muted-foreground">On the waitlist</p>}
                </EventLine>
              ))}
            </ul>
          )}
        </Panel>

        <Panel title="Events you are running" link={{ href: "/dashboard/manage", label: "Manage all" }}>
          {upcomingMine.length === 0 ? (
            <Empty text="You are not running anything soon." href="/events/create" label="Organise an event" />
          ) : (
            <ul className="space-y-1">
              {upcomingMine.slice(0, 3).map((event) => (
                <EventLine key={event._id} event={event} href={`/dashboard/manage/${event._id}`}>
                  <SpotsBar going={event.counts.going} capacity={event.capacity} waitlisted={event.counts.waitlisted} />
                </EventLine>
              ))}
            </ul>
          )}
        </Panel>
      </div>

      <Panel title="Latest certificates" link={{ href: "/profile", label: "See my impact" }}>
        {!impact ? (
          <Skeleton className="h-24 rounded-xl" />
        ) : impact.certificates.length === 0 ? (
          <p className="text-sm text-muted-foreground">Check in at an event and your certificate appears here.</p>
        ) : (
          <ul className="grid gap-3 sm:grid-cols-3">
            {impact.certificates.slice(0, 3).map((cert) => (
              <li key={cert.code}>
                <Link href={`/certificates/${cert.code}`} className="block h-full rounded-xl border bg-background p-4 transition-colors hover:border-primary/40">
                  <Award className="size-5 text-primary" />
                  <p className="mt-2 line-clamp-2 text-sm font-medium">{cert.title}</p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {formatDate(cert.eventDate, { weekday: undefined })} · {hoursLabel(cert.hours)}
                  </p>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </Panel>
    </div>
  );
}
