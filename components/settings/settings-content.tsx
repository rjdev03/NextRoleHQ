"use client";

import { useState, type SyntheticEvent } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import {
  UserRound,
  Mail,
  LockKeyhole,
  Palette,
  CalendarDays,
  Sun,
  Moon,
  ShieldCheck,
  Loader2,
  Check,
  Eye,
  EyeOff,
} from "lucide-react";
import { authClient } from "@/lib/auth/auth-client";
import { useTheme } from "@/components/theme-provider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface SettingsContentProps {
  initialName: string;
  email: string;
  createdAt: string;
}

function SectionHeader({
  icon: Icon,
  title,
  description,
}: {
  icon: React.ElementType;
  title: string;
  description: string;
}) {
  return (
    <div className="flex items-start gap-3">
      <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
        <Icon className="size-5" />
      </div>

      <div>
        <h2 className="text-sm font-semibold text-foreground">{title}</h2>
        <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
          {description}
        </p>
      </div>
    </div>
  );
}

function PasswordVisibilityButton({
  visible,
  onToggle,
  label,
}: {
  visible: boolean;
  onToggle: () => void;
  label: string;
}) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={`${visible ? "Hide" : "Show"} ${label}`}
      aria-pressed={visible}
      className="absolute top-1/2 right-3 flex size-7 -translate-y-1/2 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
    >
      {visible ? (
        <EyeOff className="size-4" />
      ) : (
        <Eye className="size-4" />
      )}
    </button>
  );
}

export default function SettingsContent({
  initialName,
  email,
  createdAt,
}: SettingsContentProps) {
  const router = useRouter();
  const { theme, toggleTheme } = useTheme();

  const [name, setName] = useState(initialName);
  const [savingProfile, setSavingProfile] = useState(false);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [changingPassword, setChangingPassword] = useState(false);

  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  async function handleProfileUpdate(
    event: SyntheticEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    const trimmedName = name.trim();

    if (!trimmedName) {
      toast.error("Name cannot be empty.");
      return;
    }

    if (trimmedName === initialName) {
      toast.error("No changes to save.");
      return;
    }

    setSavingProfile(true);

    try {
      const { error } = await authClient.updateUser({
        name: trimmedName,
      });

      if (error) {
        toast.error(error.message || "Unable to update your profile.");
        return;
      }

      toast.success("Profile updated successfully.");
      router.refresh();
    } catch {
      toast.error("Something went wrong while updating your profile.");
    } finally {
      setSavingProfile(false);
    }
  }

  async function handlePasswordChange(
    event: SyntheticEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    if (!currentPassword || !newPassword || !confirmPassword) {
      toast.error("Please complete all password fields.");
      return;
    }

    if (newPassword.length < 8) {
      toast.error("Your new password must contain at least 8 characters.");
      return;
    }

    if (newPassword !== confirmPassword) {
      toast.error("New passwords do not match.");
      return;
    }

    if (currentPassword === newPassword) {
      toast.error("Your new password must be different.");
      return;
    }

    setChangingPassword(true);

    try {
      const { error } = await authClient.changePassword({
        currentPassword,
        newPassword,
        revokeOtherSessions: true,
      });

      if (error) {
        toast.error(error.message || "Unable to change your password.");
        return;
      }

      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");

      setShowCurrentPassword(false);
      setShowNewPassword(false);
      setShowConfirmPassword(false);

      toast.success(
        "Password changed successfully. Other sessions have been revoked.",
      );
    } catch {
      toast.error("Something went wrong while changing your password.");
    } finally {
      setChangingPassword(false);
    }
  }

  const accountCreated = new Intl.DateTimeFormat("en", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(createdAt));

  return (
    <div className="mx-auto max-w-5xl space-y-8">
      {/* Page heading */}
      <div>
        <p className="text-xs font-semibold tracking-[0.14em] text-primary uppercase">
          Preferences
        </p>

        <h1 className="mt-2 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          Settings
        </h1>

        <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted-foreground">
          Manage your account, personalize your workspace, and keep your
          account secure.
        </p>
      </div>

      {/* Account overview */}
      <section className="rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
          <div className="flex size-16 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-xl font-bold text-primary">
            {initialName
              .trim()
              .split(/\s+/)
              .map((part) => part[0])
              .join("")
              .slice(0, 2)
              .toUpperCase() || "NR"}
          </div>

          <div className="min-w-0 flex-1">
            <h2 className="truncate text-lg font-semibold text-foreground">
              {initialName}
            </h2>

            <p className="mt-1 truncate text-sm text-muted-foreground">
              {email}
            </p>

            <div className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-2.5 py-1 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
              <ShieldCheck className="size-3.5" />
              Account active
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <CalendarDays className="size-4" />
            Joined {accountCreated}
          </div>
        </div>
      </section>

      {/* Profile */}
      <section className="rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6">
        <SectionHeader
          icon={UserRound}
          title="Profile information"
          description="Update your personal information and account details."
        />

        <form onSubmit={handleProfileUpdate} className="mt-6 space-y-5">
          <div className="grid gap-5 sm:grid-cols-2">
            <div className="space-y-2">
              <label
                htmlFor="profile-name"
                className="text-xs font-semibold text-foreground"
              >
                Full name
              </label>

              <Input
                id="profile-name"
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="Your name"
                maxLength={100}
                required
                className="h-11 rounded-xl"
              />
            </div>

            <div className="space-y-2">
              <label
                htmlFor="profile-email"
                className="text-xs font-semibold text-foreground"
              >
                Email address
              </label>

              <div className="relative">
                <Input
                  id="profile-email"
                  value={email}
                  readOnly
                  className="h-11 rounded-xl bg-muted/50 pr-10 text-muted-foreground"
                />

                <Mail className="absolute top-1/2 right-3 size-4 -translate-y-1/2 text-muted-foreground" />
              </div>

              <p className="text-[11px] text-muted-foreground">
                Email address cannot currently be changed.
              </p>
            </div>
          </div>

          <div className="flex justify-end border-t border-border pt-5">
            <Button
              type="submit"
              disabled={
                savingProfile ||
                !name.trim() ||
                name.trim() === initialName
              }
              className="min-w-32 rounded-xl"
            >
              {savingProfile ? (
                <>
                  <Loader2 className="size-4 animate-spin" />
                  Saving...
                </>
              ) : (
                "Save changes"
              )}
            </Button>
          </div>
        </form>
      </section>

      {/* Appearance */}
      <section className="rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6">
        <SectionHeader
          icon={Palette}
          title="Appearance"
          description="Customize how NextRoleHQ looks on your device."
        />

        <div className="mt-6 flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-semibold text-foreground">
              Interface theme
            </p>

            <p className="mt-1 text-xs text-muted-foreground">
              Choose between light and dark appearance.
            </p>
          </div>

          <div className="flex items-center gap-2 rounded-xl border border-border bg-muted/40 p-1">
            <Button
              type="button"
              variant={theme === "light" ? "default" : "ghost"}
              size="sm"
              onClick={() => {
                if (theme !== "light") toggleTheme();
              }}
              className="rounded-lg"
              aria-pressed={theme === "light"}
            >
              <Sun className="size-4" />
              Light
              {theme === "light" && <Check className="size-3.5" />}
            </Button>

            <Button
              type="button"
              variant={theme === "dark" ? "default" : "ghost"}
              size="sm"
              onClick={() => {
                if (theme !== "dark") toggleTheme();
              }}
              className="rounded-lg"
              aria-pressed={theme === "dark"}
            >
              <Moon className="size-4" />
              Dark
              {theme === "dark" && <Check className="size-3.5" />}
            </Button>
          </div>
        </div>
      </section>

      {/* Security */}
      <section className="rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6">
        <SectionHeader
          icon={LockKeyhole}
          title="Security"
          description="Keep your account protected by using a strong password."
        />

        <form onSubmit={handlePasswordChange} className="mt-6 space-y-5">
          <div className="grid gap-5 sm:grid-cols-2">
            <div className="space-y-2 sm:col-span-2">
              <label
                htmlFor="current-password"
                className="text-xs font-semibold text-foreground"
              >
                Current password
              </label>

              <div className="relative">
                <Input
                  id="current-password"
                  type={showCurrentPassword ? "text" : "password"}
                  autoComplete="current-password"
                  value={currentPassword}
                  onChange={(event) => setCurrentPassword(event.target.value)}
                  placeholder="Enter your current password"
                  className="h-11 rounded-xl pr-12"
                  required
                />

                <PasswordVisibilityButton
                  visible={showCurrentPassword}
                  onToggle={() =>
                    setShowCurrentPassword((visible) => !visible)
                  }
                  label="current password"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label
                htmlFor="new-password"
                className="text-xs font-semibold text-foreground"
              >
                New password
              </label>

              <div className="relative">
                <Input
                  id="new-password"
                  type={showNewPassword ? "text" : "password"}
                  autoComplete="new-password"
                  value={newPassword}
                  onChange={(event) => setNewPassword(event.target.value)}
                  placeholder="At least 8 characters"
                  minLength={8}
                  maxLength={128}
                  className="h-11 rounded-xl pr-12"
                  required
                />

                <PasswordVisibilityButton
                  visible={showNewPassword}
                  onToggle={() => setShowNewPassword((visible) => !visible)}
                  label="new password"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label
                htmlFor="confirm-password"
                className="text-xs font-semibold text-foreground"
              >
                Confirm new password
              </label>

              <div className="relative">
                <Input
                  id="confirm-password"
                  type={showConfirmPassword ? "text" : "password"}
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(event) => setConfirmPassword(event.target.value)}
                  placeholder="Enter your new password again"
                  minLength={8}
                  maxLength={128}
                  className="h-11 rounded-xl pr-12"
                  required
                />

                <PasswordVisibilityButton
                  visible={showConfirmPassword}
                  onToggle={() =>
                    setShowConfirmPassword((visible) => !visible)
                  }
                  label="confirm password"
                />
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-border bg-muted/40 p-3">
            <div className="flex items-start gap-2.5">
              <ShieldCheck className="mt-0.5 size-4 shrink-0 text-primary" />

              <p className="text-xs leading-relaxed text-muted-foreground">
                Changing your password will revoke your other active sessions.
                You may need to sign in again on your other devices.
              </p>
            </div>
          </div>

          <div className="flex justify-end border-t border-border pt-5">
            <Button
              type="submit"
              disabled={
                changingPassword ||
                !currentPassword ||
                !newPassword ||
                !confirmPassword
              }
              className="min-w-40 rounded-xl"
            >
              {changingPassword ? (
                <>
                  <Loader2 className="size-4 animate-spin" />
                  Updating...
                </>
              ) : (
                <>
                  <LockKeyhole className="size-4" />
                  Update password
                </>
              )}
            </Button>
          </div>
        </form>
      </section>

      <p className="pb-2 text-center text-xs text-muted-foreground">
        NextRoleHQ · Your career workspace
      </p>
    </div>
  );
}
