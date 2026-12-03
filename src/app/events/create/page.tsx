import type { Metadata } from "next";
import EventForm from "@/components/events/EventForm";
import PageHeader from "@/components/PageHeader";

export const metadata: Metadata = { title: "Create an event" };

export default function CreateEventPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
      <PageHeader
        eyebrow="Organise"
        title="Create an event"
        description="Tell volunteers what you need. Uthon will warn you if a similar event is already planned nearby."
      />
      <div className="mt-10 rounded-3xl border bg-card p-6 shadow-sm sm:p-10">
        <EventForm />
      </div>
    </div>
  );
}
