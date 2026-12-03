"use client";

import { Link2, Printer } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";

export default function CertificateActions({ verifyUrl }: { verifyUrl: string }) {
  return (
    <div className="flex flex-wrap justify-center gap-3 print:hidden">
      <Button onClick={() => window.print()}>
        <Printer /> Print or save as PDF
      </Button>
      <Button
        variant="outline"
        onClick={async () => {
          await navigator.clipboard.writeText(verifyUrl);
          toast.success("Verify link copied. Share it with whoever needs proof.");
        }}
      >
        <Link2 /> Copy verify link
      </Button>
    </div>
  );
}
