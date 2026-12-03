import type { Metadata } from "next";
import EditEventLoader from "@/components/events/EditEventLoader";
import PageHeader from "@/components/PageHeader";

export const metadata: Metadata = { title: "Edit event" };

export default async function EditEventPage({ params }: PageProps<"/dashboard/manage/[id]/edit">) {
  const { id } = await params;
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
      <PageHeader eyebrow="Manage" title="Edit event" description="Changes are visible to volunteers straight away." />
      <div className="mt-10 rounded-3xl border bg-card p-6 shadow-sm sm:p-10">
        <EditEventLoader id={id} />
      </div>
    </div>
  );
}
