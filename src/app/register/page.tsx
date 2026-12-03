import type { Metadata } from "next";
import { Suspense } from "react";
import AuthShell from "@/components/auth/AuthShell";
import RegisterForm from "@/components/auth/RegisterForm";
import { Skeleton } from "@/components/ui/skeleton";

export const metadata: Metadata = { title: "Create an account" };

export default function RegisterPage() {
  return (
    <AuthShell title="Join your neighbours" subtitle="Create a free account to join and organise community events.">
      <Suspense fallback={<Skeleton className="h-[28rem] w-full rounded-2xl" />}>
        <RegisterForm />
      </Suspense>
    </AuthShell>
  );
}
