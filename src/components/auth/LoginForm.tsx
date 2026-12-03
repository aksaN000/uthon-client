"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { HandHeart, Megaphone } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import type { z } from "zod";
import TextField from "@/components/forms/TextField";
import { Button } from "@/components/ui/button";
import { FieldGroup, FieldSeparator } from "@/components/ui/field";
import { signIn } from "@/lib/auth-client";
import { authErrorMessage, DEMO_ACCOUNTS } from "@/lib/auth-errors";
import { loginSchema } from "@/lib/schemas";
import { clearApiToken } from "@/lib/use-api";
import GoogleButton from "./GoogleButton";

type Values = z.infer<typeof loginSchema>;

export default function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirect = searchParams.get("redirect");
  const destination = redirect?.startsWith("/") ? redirect : "/";
  const [demoLoading, setDemoLoading] = useState<string | null>(null);

  const form = useForm<Values>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  useEffect(() => {
    if (redirect) toast.info("Please log in to continue", { id: "login-required" });
  }, [redirect]);

  const login = async (values: Values) => {
    const { data, error } = await signIn.email(values);
    if (error) {
      toast.error(authErrorMessage(error, "Login failed. Please try again."));
      return false;
    }
    clearApiToken();
    toast.success(`Welcome back, ${data.user.name.split(" ")[0]}!`);
    router.push(destination);
    router.refresh();
    return true;
  };

  const loginAsDemo = async (key: keyof typeof DEMO_ACCOUNTS) => {
    setDemoLoading(key);
    const { email, password } = DEMO_ACCOUNTS[key];
    const ok = await login({ email, password });
    if (!ok) setDemoLoading(null);
  };

  return (
    <div className="space-y-6">
      <form onSubmit={form.handleSubmit(login)} noValidate>
        <FieldGroup>
          <TextField control={form.control} name="email" label="Email" type="email" placeholder="you@example.com" autoComplete="email" />
          <TextField control={form.control} name="password" label="Password" type="password" placeholder="Your password" autoComplete="current-password" />
          <Button type="submit" className="h-11 w-full" disabled={form.formState.isSubmitting}>
            {form.formState.isSubmitting ? "Logging in..." : "Login"}
          </Button>
        </FieldGroup>
      </form>

      <FieldSeparator>or</FieldSeparator>
      <GoogleButton callbackURL={destination} />

      <div className="rounded-2xl border border-dashed bg-muted/50 p-4">
        <p className="text-sm font-medium">Just exploring? Try a demo account</p>
        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          <Button variant="secondary" disabled={demoLoading !== null} onClick={() => loginAsDemo("volunteer")}>
            <HandHeart /> {demoLoading === "volunteer" ? "Opening..." : DEMO_ACCOUNTS.volunteer.label}
          </Button>
          <Button variant="secondary" disabled={demoLoading !== null} onClick={() => loginAsDemo("organiser")}>
            <Megaphone /> {demoLoading === "organiser" ? "Opening..." : DEMO_ACCOUNTS.organiser.label}
          </Button>
        </div>
      </div>

      <p className="text-center text-sm text-muted-foreground">
        New to Uthon?{" "}
        <Link
          href={redirect ? `/register?redirect=${encodeURIComponent(redirect)}` : "/register"}
          className="font-semibold text-primary hover:underline"
        >
          Create an account
        </Link>
      </p>
    </div>
  );
}
