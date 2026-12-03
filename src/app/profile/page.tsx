import type { Metadata } from "next";
import ProfileView from "@/components/profile/ProfileView";

export const metadata: Metadata = { title: "My profile" };

export default function ProfilePage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
      <ProfileView />
    </div>
  );
}
