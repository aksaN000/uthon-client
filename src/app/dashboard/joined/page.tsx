import type { Metadata } from "next";
import JoinedEvents from "@/components/dashboard/JoinedEvents";
import PageHeader from "@/components/PageHeader";

export const metadata: Metadata = { title: "Joined events" };

export default function JoinedPage() {
  return (
    <div>
      <PageHeader
        compact
        eyebrow="Volunteer"
        title="Joined events"
        description="Every event you've signed up for, sorted by date. Confirm, add to your calendar, or grab a certificate."
      />
      <div className="mt-8">
        <JoinedEvents />
      </div>
    </div>
  );
}
