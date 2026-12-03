import type { Metadata } from "next";
import CoverageExplorer from "@/components/coverage/CoverageExplorer";
import PageHeader from "@/components/PageHeader";

export const metadata: Metadata = {
  title: "Coverage map",
  description: "See which districts of Bangladesh already have community events planned, and which have none.",
};

export default function CoveragePage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
      <PageHeader
        eyebrow="Coverage map"
        title="Where help is going, and where it isn't"
        description="Drives tend to cluster in the same places while nearby districts get nothing. Use this map before you plan your next event."
      />
      <div className="mt-10">
        <CoverageExplorer />
      </div>
    </div>
  );
}
