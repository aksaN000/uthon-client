import { apiFetch } from "@/lib/api";
import type { Stats } from "@/lib/types";

export default async function ImpactStats() {
  const stats = await apiFetch<Stats>("/stats").catch(() => null);
  if (!stats) return null;

  const items = [
    { value: stats.upcomingEvents, label: "Upcoming events" },
    { value: stats.volunteers, label: "Volunteers signed up" },
    { value: stats.verifiedHours, label: "Verified service hours" },
    { value: stats.districtsReached, label: "Districts reached" },
  ];

  return (
    <div>
      <dl className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {items.map((item) => (
          <div key={item.label} className="rounded-2xl border bg-card p-6 text-center shadow-sm">
            <dt className="text-sm text-muted-foreground">{item.label}</dt>
            <dd className="mt-2 font-heading text-4xl font-semibold text-primary sm:text-5xl">
              {item.value.toLocaleString("en-US")}
            </dd>
          </div>
        ))}
      </dl>
      <p className="mt-4 text-center text-sm text-muted-foreground">
        Figures include the sample events that let you try Uthon.
      </p>
    </div>
  );
}
