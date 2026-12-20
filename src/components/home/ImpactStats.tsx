import { apiFetch } from "@/lib/api";
import type { Stats } from "@/lib/types";

export default async function ImpactStats() {
  const stats = await apiFetch<Stats>("/stats").catch(() => null);
  if (!stats) return null;

  const items = [
    { value: stats.upcomingEvents, label: "Upcoming events" },
    { value: stats.volunteers, label: "Volunteers" },
    { value: stats.verifiedHours, label: "Verified hours" },
    { value: stats.districtsReached, label: "Districts reached" },
  ];

  return (
    <div>
      <dl className="grid grid-cols-2 overflow-hidden rounded-3xl border bg-card lg:grid-cols-4">
        {items.map((item, i) => (
          <div
            key={item.label}
            className={`flex flex-col-reverse gap-1 p-6 text-center sm:p-8 ${i % 2 === 1 ? "border-l" : ""} ${i > 1 ? "border-t lg:border-t-0" : ""} ${i === 2 ? "lg:border-l" : ""}`}
          >
            <dt className="text-sm text-muted-foreground">{item.label}</dt>
            <dd className="font-heading text-4xl font-semibold sm:text-5xl">{item.value.toLocaleString("en-US")}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-4 text-center text-sm text-muted-foreground">
        Figures include the sample events that let you try Uthon.
      </p>
    </div>
  );
}
