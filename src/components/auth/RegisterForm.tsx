"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import type { z } from "zod";
import TextField from "@/components/forms/TextField";
import { Button } from "@/components/ui/button";
import { FieldGroup, FieldSeparator } from "@/components/ui/field";
import { signUp } from "@/lib/auth-client";
import { authErrorMessage } from "@/lib/auth-errors";
import { registerSchema } from "@/lib/schemas";
import { clearApiToken } from "@/lib/use-api";
import GoogleButton from "./GoogleButton";

type Values = z.infer<typeof registerSchema>;

export default function RegisterForm() {
  const router = useRouter();
  const redirect = useSearchParams().get("redirect");
  const destination = redirect?.startsWith("/") ? redirect : "/";

  const form = useForm<Values>({
    resolver: zodResolver(registerSchema),
    defaultValues: { name: "", email: "", photoURL: "", password: "" },
  });

  const onInvalid = () => toast.error("Please fix the highlighted fields");

  const onSubmit = async ({ name, email, photoURL, password }: Values) => {
    const { error } = await signUp.email({ name, email, password, image: photoURL });
    if (error) {
      toast.error(authErrorMessage(error, "Could not create your account. Please try again."));
      return;
    }
    clearApiToken();
    toast.success(`Welcome to Uthon, ${name.split(" ")[0]}! Your account is ready.`);
    router.push(destination);
    router.refresh();
  };

  return (
    <div className="space-y-6">
      <form onSubmit={form.handleSubmit(onSubmit, onInvalid)} noValidate>
        <FieldGroup>
          <TextField control={form.control} name="name" label="Full name" placeholder="e.g. Nusrat Jahan" autoComplete="name" />
          <TextField control={form.control} name="email" label="Email" type="email" placeholder="you@example.com" autoComplete="email" />
          <TextField
            control={form.control}
            name="photoURL"
            label="Photo URL"
            type="url"
            placeholder="https://..."
            description="A link to your profile photo"
          />
          <TextField
            control={form.control}
            name="password"
            label="Password"
            type="password"
            placeholder="Create a password"
            autoComplete="new-password"
            description="At least 6 characters, with an uppercase and a lowercase letter"
          />
          <Button type="submit" className="h-11 w-full" disabled={form.formState.isSubmitting}>
            {form.formState.isSubmitting ? "Creating account..." : "Create account"}
          </Button>
        </FieldGroup>
      </form>

      <FieldSeparator>or</FieldSeparator>
      <GoogleButton callbackURL={destination} />

      <p className="text-center text-sm text-muted-foreground">
        Already have an account?{" "}
        <Link
          href={redirect ? `/login?redirect=${encodeURIComponent(redirect)}` : "/login"}
          className="font-semibold text-primary hover:underline"
        >
          Log in
        </Link>
      </p>
    </div>
  );
}
