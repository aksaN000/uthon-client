import type { Metadata } from "next";
import { Suspense } from "react";
import AuthShell from "@/components/auth/AuthShell";
import LoginForm from "@/components/auth/LoginForm";
import { Skeleton } from "@/components/ui/skeleton";

export const metadata: Metadata = { title: "Login" };

export default function LoginPage() {
  return (
    <AuthShell title="Welcome back" subtitle="Log in to join events, check in and see your impact.">
      <Suspense fallback={<Skeleton className="h-96 w-full rounded-2xl" />}>
        <LoginForm />
      </Suspense>
    </AuthShell>
  );
}
