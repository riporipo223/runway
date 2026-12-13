import type { Metadata } from "next";
import { Suspense } from "react";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ProfileForm } from "@/features/profile/profile-form";
import { getProfile } from "@/features/profile/queries";

export const metadata: Metadata = { title: "Pengaturan - Runway" };

async function ProfileCard() {
  const profile = await getProfile();

  return (
    <Card>
      <CardHeader>
        <CardTitle>Profil</CardTitle>
        <CardDescription>{profile.email}</CardDescription>
      </CardHeader>
      <CardContent>
        <ProfileForm
          fullName={profile.full_name ?? ""}
          profession={profile.profession ?? ""}
        />
      </CardContent>
    </Card>
  );
}

export default function SettingsPage() {
  return (
    <div className="grid max-w-lg gap-6">
      <h1 className="text-2xl font-semibold tracking-tight">Pengaturan</h1>
      <Suspense fallback={<p className="text-muted-foreground">Memuat profil…</p>}>
        <ProfileCard />
      </Suspense>
    </div>
  );
}
