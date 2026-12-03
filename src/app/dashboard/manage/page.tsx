import { Plus } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import ManageEvents from "@/components/dashboard/ManageEvents";
import PageHeader from "@/components/PageHeader";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = { title: "Manage events" };

export default function ManagePage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
      <PageHeader eyebrow="Organiser" title="Manage events" description="Everything you've organised, with who's coming and who came.">
        <Button asChild size="lg" className="rounded-full">
          <Link href="/events/create">
            <Plus /> New event
          </Link>
        </Button>
      </PageHeader>
      <div className="mt-10">
        <ManageEvents />
      </div>
    </div>
  );
}
