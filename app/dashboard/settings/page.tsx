import { Suspense } from "react";
import { redirect } from "next/navigation";

import { getSession } from "@/lib/auth/auth";
import SettingsContent from "@/components/settings/settings-content";

async function SettingsPageContent() {
  const session = await getSession();

  if (!session?.user) {
    redirect("/sign-in");
  }

  return (
    <SettingsContent
      initialName={session.user.name}
      email={session.user.email}
      createdAt={session.user.createdAt.toISOString()}
    />
  );
}

function SettingsSkeleton() {
  return (
    <div className="space-y-6">
      <div className="h-8 w-48 animate-pulse rounded-lg bg-muted" />
      <div className="h-32 animate-pulse rounded-2xl bg-muted" />
      <div className="h-56 animate-pulse rounded-2xl bg-muted" />
    </div>
  );
}

export default function SettingsPage() {
  return (
    <Suspense fallback={<SettingsSkeleton />}>
      <SettingsPageContent />
    </Suspense>
  );
}
