import type { Metadata } from "next";
import EditEventLoader from "@/components/events/EditEventLoader";
import PageHeader from "@/components/PageHeader";

export const metadata: Metadata = { title: "Edit event" };

export default async function EditEventPage({ params }: PageProps<"/dashboard/manage/[id]/edit">) {
  const { id } = await params;
  return (
    <div>
      <PageHeader compact eyebrow="Manage" title="Edit event" description="Changes are visible to volunteers straight away." />
      <div className="mt-8 rounded-3xl border bg-card p-6 shadow-sm sm:p-10">
        <EditEventLoader id={id} />
      </div>
    </div>
  );
}
