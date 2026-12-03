import { BadgeCheck, ShieldAlert } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ApiError, apiFetch } from "@/lib/api";
import { typeLabel } from "@/lib/event-types";
import { formatDate, formatTime, hoursLabel } from "@/lib/format";
import type { Certificate } from "@/lib/types";

export const metadata: Metadata = { title: "Verify certificate" };

export default async function VerifyCodePage({ params }: PageProps<"/verify/[code]">) {
  const { code } = await params;
  let certificate: Certificate | null = null;
  try {
    certificate = await apiFetch<Certificate>(`/certificates/${encodeURIComponent(code)}`);
  } catch (error) {
    if (!(error instanceof ApiError && error.status === 404)) throw error;
  }

  if (!certificate) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <ShieldAlert className="mx-auto size-16 text-destructive" />
        <h1 className="mt-6 text-3xl font-semibold">No certificate found</h1>
        <p className="mt-3 text-muted-foreground">
          No Uthon certificate matches <span className="font-mono">{code}</span>. Check the code for typos.
        </p>
        <Button asChild variant="outline" className="mt-8">
          <Link href="/verify">Try another code</Link>
        </Button>
      </div>
    );
  }

  const { event } = certificate;
  const organiser = certificate.role === "organiser";
  const rows = [
    [organiser ? "Name" : "Volunteer", certificate.volunteer],
    ["Role", organiser ? "Organiser" : "Volunteer"],
    ["Event", event.title],
    ["Type", typeLabel(event)],
    ["Where", `${event.area}, ${event.district}`],
    ["Date", formatDate(event.eventDate)],
    ["Verified hours", hoursLabel(event.hours)],
    ...(organiser
      ? [["Volunteers checked in", String(certificate.volunteersCheckedIn ?? 0)]]
      : [
          ["Organiser", event.organizer],
          ["Checked in at", `${formatTime(certificate.checkedInAt!)}, ${formatDate(certificate.checkedInAt!)}`],
        ]),
  ];

  return (
    <div className="mx-auto max-w-2xl px-4 py-16 sm:px-6">
      <div className="rounded-3xl border-2 border-leaf/50 bg-card p-8 shadow-sm">
        <p className="flex items-center gap-2 text-lg font-semibold text-leaf">
          <BadgeCheck className="size-7" /> Genuine Uthon certificate
        </p>
        <p className="mt-2 text-muted-foreground">
          {organiser
            ? "This certificate was issued to the organiser after the event ended and volunteers had checked in with its live QR code."
            : "This certificate was issued when the volunteer checked in at the event with the organiser's live QR code."}
        </p>
        <dl className="mt-8 divide-y">
          {rows.map(([label, value]) => (
            <div key={label} className="grid grid-cols-[140px_1fr] gap-4 py-3 text-sm sm:text-base">
              <dt className="text-muted-foreground">{label}</dt>
              <dd className="font-medium">
                {label === "Organiser" ? (
                  <Link href={`/organizers/${event.organizerId}`} className="hover:underline">
                    {value}
                  </Link>
                ) : (
                  value
                )}
              </dd>
            </div>
          ))}
        </dl>
        <p className="mt-6 font-mono text-sm text-muted-foreground">{certificate.code}</p>
      </div>
    </div>
  );
}
