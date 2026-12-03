const TZ = "Asia/Dhaka";

export function formatDate(value: string | Date, options: Intl.DateTimeFormatOptions = {}) {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: TZ,
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
    ...options,
  }).format(new Date(value));
}

export function formatTime(value: string | Date) {
  return new Intl.DateTimeFormat("en-GB", { timeZone: TZ, hour: "numeric", minute: "2-digit", hour12: true }).format(
    new Date(value),
  );
}

export function formatDateTime(value: string | Date) {
  return `${formatDate(value)}, ${formatTime(value)}`;
}

export function countdown(value: string | Date, now = Date.now(), durationHours = 3) {
  const target = new Date(value).getTime();
  const diff = target - now;
  if (diff < 0) return now < target + durationHours * 3600e3 ? "Happening now" : "Finished";

  const dayKey = (t: number) => new Intl.DateTimeFormat("en-CA", { timeZone: TZ }).format(new Date(t));
  const days = Math.round((Date.parse(dayKey(target)) - Date.parse(dayKey(now))) / 86400e3);

  if (diff < 3600e3) return `In ${Math.max(1, Math.round(diff / 60000))} min`;
  if (days === 0) return "Today";
  if (days === 1) return "Tomorrow";
  if (days < 7) return `In ${days} days`;
  if (days < 14) return "Next week";
  return `In ${Math.round(days / 7)} weeks`;
}

export function hoursLabel(hours: number) {
  if (hours < 1) return `${Math.round(hours * 60)} min`;
  return `${hours % 1 === 0 ? hours : hours.toFixed(1)} ${hours === 1 ? "hour" : "hours"}`;
}

export function toDhakaInputs(value: string | Date) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: TZ,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(new Date(value));
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "";
  return { date: `${get("year")}-${get("month")}-${get("day")}`, time: `${get("hour")}:${get("minute")}` };
}

export function fromDhakaInputs(date: string, time: string) {
  return new Date(`${date}T${time}:00+06:00`);
}
