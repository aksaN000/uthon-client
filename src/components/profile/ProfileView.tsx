"use client";

import { Award, Clock, Lock, MapPin, Medal, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { initials } from "@/components/layout/UserMenu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useSession } from "@/lib/auth-client";
import { TYPE_META } from "@/lib/event-types";
import { formatDate, hoursLabel } from "@/lib/format";
import type { EventType, Impact } from "@/lib/types";
import { authedFetch } from "@/lib/use-api";
import { cn } from "@/lib/utils";
import EditProfileDialog from "./EditProfileDialog";

export default function ProfileView() {
  const { data: session, isPending } = useSession();
  const [impact, setImpact] = useState<Impact | null>(null);

  useEffect(() => {
    if (!session) return;
    let active = true;
    authedFetch<Impact>("/me/impact")
      .then((data) => active && setImpact(data))
      .catch(() => active && setImpact(null));
    return () => {
      active = false;
    };
  }, [session]);

  if (isPending || !session) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-36 w-full rounded-3xl" />
        <Skeleton className="h-64 w-full rounded-3xl" />
      </div>
    );
  }

  const { user } = session;
  const maxHours = impact ? Math.max(1, ...Object.values(impact.hoursByType)) : 1;

  return (
    <div className="space-y-8">
      <section className="flex flex-col gap-6 rounded-3xl border bg-card p-6 shadow-sm sm:flex-row sm:items-center sm:p-8">
        <Avatar className="size-24 border-4 border-accent">
          {user.image && <AvatarImage src={user.image} alt={user.name} />}
          <AvatarFallback className="bg-secondary text-2xl font-semibold text-secondary-foreground">{initials(user.name)}</AvatarFallback>
        </Avatar>
        <div className="flex-1">
          <h1 className="text-3xl font-semibold">{user.name}</h1>
          <p className="text-muted-foreground">{user.email}</p>
          <p className="mt-1 text-sm text-muted-foreground">Member since {formatDate(user.createdAt, { weekday: undefined })}</p>
        </div>
        <EditProfileDialog name={user.name} image={user.image} />
      </section>

      {!impact ? (
        <Skeleton className="h-48 w-full rounded-3xl" />
      ) : (
        <>
          <section className="grid gap-4 sm:grid-cols-3">
            <Stat icon={Clock} value={hoursLabel(impact.verifiedHours)} label="Verified service" />
            <Stat
              icon={ShieldCheck}
              value={String(impact.eventsAttended + impact.eventsOrganised)}
              label={impact.eventsOrganised > 0 ? `Events (${impact.eventsOrganised} organised)` : "Events attended"}
            />
            <Stat icon={MapPin} value={String(impact.districts.length)} label="Districts helped" />
          </section>

          <section className="grid gap-6 lg:grid-cols-2">
            <div className="rounded-3xl border bg-card p-6">
              <h2 className="text-xl font-semibold">Hours by cause</h2>
              {Object.keys(impact.hoursByType).length === 0 ? (
                <p className="mt-4 text-muted-foreground">Check in at your first event to start counting.</p>
              ) : (
                <ul className="mt-5 space-y-4">
                  {Object.entries(impact.hoursByType)
                    .sort((a, b) => b[1] - a[1])
                    .map(([type, hours]) => {
                      const meta = TYPE_META[type as EventType] ?? TYPE_META.Other;
                      return (
                        <li key={type}>
                          <div className="flex justify-between text-sm">
                            <span className="flex items-center gap-1.5 font-medium">
                              <meta.icon className="size-4" style={{ color: meta.color }} /> {type}
                            </span>
                            <span className="text-muted-foreground">{hoursLabel(hours)}</span>
                          </div>
                          <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-muted">
                            <div className="h-full rounded-full" style={{ width: `${(hours / maxHours) * 100}%`, backgroundColor: meta.color }} />
                          </div>
                        </li>
                      );
                    })}
                </ul>
              )}
            </div>

            <div className="rounded-3xl border bg-card p-6">
              <h2 className="text-xl font-semibold">Milestones</h2>
              <p className="mt-1 text-sm text-muted-foreground">Personal goals, not a leaderboard. Only you see these.</p>
              <ul className="mt-5 grid grid-cols-2 gap-3">
                {impact.badges.map((badge) => (
                  <li
                    key={badge.id}
                    className={cn(
                      "flex items-center gap-2 rounded-xl border p-3 text-sm",
                      badge.earned ? "border-marigold bg-marigold/10 font-medium" : "text-muted-foreground opacity-70",
                    )}
                  >
                    {badge.earned ? <Medal className="size-5 text-marigold" /> : <Lock className="size-4" />}
                    {badge.label}
                  </li>
                ))}
              </ul>
            </div>
          </section>

          <section className="rounded-3xl border bg-card p-6">
            <div className="flex flex-wrap items-end justify-between gap-2">
              <div>
                <h2 className="text-xl font-semibold">My certificates</h2>
                <p className="mt-1 flex items-center gap-1.5 text-sm text-muted-foreground">
                  <Lock className="size-3.5" /> Private. Each one has a verify link you can share when you choose.
                </p>
              </div>
            </div>
            {impact.certificates.length === 0 ? (
              <div className="mt-6 rounded-2xl border border-dashed p-8 text-center">
                <p className="text-muted-foreground">
                  No certificates yet. They appear here after you check in at an event, or after an event you organised ends with
                  volunteers checked in.
                </p>
                <Button asChild variant="outline" className="mt-4">
                  <Link href="/events">Find an event</Link>
                </Button>
              </div>
            ) : (
              <ul className="mt-6 divide-y">
                {impact.certificates.map((cert) => (
                  <li key={cert.code} className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center">
                    <Award className="size-8 shrink-0 text-primary" />
                    <div className="min-w-0 flex-1">
                      <p className="flex items-center gap-2 font-medium">
                        <span className="truncate">{cert.title}</span>
                        {cert.role === "organiser" && (
                          <Badge variant="secondary" className="shrink-0">
                            Organiser
                          </Badge>
                        )}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {formatDate(cert.eventDate)} · {cert.district} · {hoursLabel(cert.hours)}
                      </p>
                    </div>
                    <Button asChild size="sm" variant="outline">
                      <Link href={`/certificates/${cert.code}`}>Open certificate</Link>
                    </Button>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </>
      )}
    </div>
  );
}

function Stat({ icon: Icon, value, label }: { icon: typeof Clock; value: string; label: string }) {
  return (
    <div className="rounded-3xl border bg-card p-6">
      <Icon className="size-6 text-primary" />
      <p className="mt-3 font-heading text-4xl font-semibold">{value}</p>
      <p className="text-muted-foreground">{label}</p>
    </div>
  );
}
