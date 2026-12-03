import type { UthonEvent } from "./types";

function stamp(date: Date) {
  return date.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
}

function escape(text: string) {
  return text.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\n/g, "\\n");
}

export function buildIcs(
  event: UthonEvent,
  options: { meetingPoint?: string | null; plan?: { travel: string; leaveAt: string } | null; url: string },
) {
  const start = new Date(event.eventDate);
  const end = new Date(start.getTime() + event.durationHours * 3600e3);
  const where = [options.meetingPoint, event.location.area, event.location.district].filter(Boolean).join(", ");
  const lines = [
    `Organised by ${event.organizer.name} on Uthon.`,
    options.plan ? `Your plan: leave at ${options.plan.leaveAt} by ${options.plan.travel.toLowerCase()}.` : "",
    event.itemsToBring.length ? `Bring: ${event.itemsToBring.join(", ")}.` : "",
    `Can't make it? Please free your spot so someone on the waitlist can go: ${options.url}`,
  ].filter(Boolean);

  const alarm = (trigger: string, text: string) =>
    ["BEGIN:VALARM", `TRIGGER:${trigger}`, "ACTION:DISPLAY", `DESCRIPTION:${escape(text)}`, "END:VALARM"];

  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Uthon//Community events//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:${event._id}@uthon`,
    `DTSTAMP:${stamp(new Date())}`,
    `DTSTART:${stamp(start)}`,
    `DTEND:${stamp(end)}`,
    `SUMMARY:${escape(event.title)}`,
    `LOCATION:${escape(where)}`,
    `DESCRIPTION:${escape(lines.join("\n"))}`,
    `URL:${options.url}`,
    ...alarm("-P1D", `Tomorrow: ${event.title}`),
    ...alarm("-PT2H", `In 2 hours: ${event.title}`),
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");
}

export function downloadIcs(filename: string, content: string) {
  const blob = new Blob([content], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}
