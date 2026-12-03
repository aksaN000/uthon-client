"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Pencil } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import type { z } from "zod";
import TextField from "@/components/forms/TextField";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { FieldGroup } from "@/components/ui/field";
import { updateUser } from "@/lib/auth-client";
import { profileSchema } from "@/lib/schemas";
import { clearApiToken } from "@/lib/use-api";

type Values = z.infer<typeof profileSchema>;

export default function EditProfileDialog({ name, image }: { name: string; image?: string | null }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const form = useForm<Values>({ resolver: zodResolver(profileSchema), defaultValues: { name, image: image ?? "" } });

  const onSubmit = async (values: Values) => {
    const { error } = await updateUser({ name: values.name, image: values.image || null });
    if (error) {
      toast.error(error.message ?? "Could not update your profile");
      return;
    }
    clearApiToken();
    toast.success("Profile updated");
    setOpen(false);
    router.refresh();
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (next) form.reset({ name, image: image ?? "" });
      }}
    >
      <DialogTrigger asChild>
        <Button variant="outline">
          <Pencil /> Edit profile
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="font-heading text-2xl">Edit profile</DialogTitle>
          <DialogDescription>Your name appears on certificates and to organisers of events you join.</DialogDescription>
        </DialogHeader>
        <form id="profile-form" onSubmit={form.handleSubmit(onSubmit)} noValidate>
          <FieldGroup>
            <TextField control={form.control} name="name" label="Name" />
            <TextField control={form.control} name="image" label="Photo URL" type="url" placeholder="https://..." />
          </FieldGroup>
        </form>
        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>
            Cancel
          </Button>
          <Button type="submit" form="profile-form" disabled={form.formState.isSubmitting}>
            {form.formState.isSubmitting ? "Saving..." : "Save changes"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
