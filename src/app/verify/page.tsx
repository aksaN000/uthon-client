import { ShieldCheck } from "lucide-react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export const metadata: Metadata = {
  title: "Verify a certificate",
  description: "Check that an Uthon volunteer certificate is genuine.",
};

async function lookup(formData: FormData) {
  "use server";
  const code = String(formData.get("code") ?? "").trim().toUpperCase();
  if (code) redirect(`/verify/${encodeURIComponent(code)}`);
}

export default function VerifyPage() {
  return (
    <div className="mx-auto max-w-xl px-4 py-20 text-center sm:px-6">
      <ShieldCheck className="mx-auto size-14 text-primary" />
      <h1 className="mt-6 text-4xl font-semibold">Verify a certificate</h1>
      <p className="mt-3 text-lg text-muted-foreground">
        Universities, employers and scholarship panels can check any Uthon certificate here. Enter the code printed on
        it, or scan its QR code.
      </p>
      <form action={lookup} className="mt-8 flex flex-col gap-3 sm:flex-row">
        <Input name="code" required placeholder="UTH-XXXX-XXXX-XXXX" className="h-12 font-mono uppercase" aria-label="Certificate code" />
        <Button type="submit" size="lg" className="h-12">
          Verify
        </Button>
      </form>
    </div>
  );
}
